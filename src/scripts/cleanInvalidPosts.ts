import mongoose from "mongoose";
import dotenv from "dotenv";
import Post from "../db/Post";
import User from "../db/User";
import Comment from "../db/Comment";

dotenv.config();

const cleanInvalidPosts = async () => {
  try {
    const DATABASE_URI = process.env.DATABASE_URI;

    if (!DATABASE_URI) {
      throw new Error("DATABASE_URI not found in environment variables");
    }

    console.log("Connecting to database...");
    await mongoose.connect(DATABASE_URI);
    console.log("Successfully connected to database");

    // Знаходимо всі пости
    const allPosts = await Post.find();
    console.log(`\nTotal posts in database: ${allPosts.length}`);

    let invalidPostsCount = 0;
    const invalidPostIds: any[] = [];

    // Перевіряємо кожен пост на наявність валідного автора
    for (const post of allPosts) {
      const author = await User.findById(post.author);

      if (!author) {
        console.log(`\n❌ Invalid post found:`);
        console.log(`   Post ID: ${post._id}`);
        console.log(`   Author ID: ${post.author}`);
        console.log(`   Caption: ${post.caption}`);
        console.log(`   Created at: ${(post as any).createdAt}`);

        invalidPostsCount++;
        invalidPostIds.push(post._id);
      }
    }

    console.log(`\n\n📊 Summary:`);
    console.log(`   Total posts: ${allPosts.length}`);
    console.log(`   Invalid posts (without valid author): ${invalidPostsCount}`);
    console.log(`   Valid posts: ${allPosts.length - invalidPostsCount}`);

    if (invalidPostsCount > 0) {
      console.log(`\n🗑️  Deleting ${invalidPostsCount} invalid post(s)...`);

      // Видаляємо коментарі для цих постів
      for (const postId of invalidPostIds) {
        await Comment.deleteMany({ post: postId });
      }

      // Видаляємо пости без валідного автора
      const deleteResult = await Post.deleteMany({ _id: { $in: invalidPostIds } });

      console.log(`✅ Successfully deleted ${deleteResult.deletedCount} invalid post(s) and their comments`);
    } else {
      console.log(`\n✅ No invalid posts found. Database is clean!`);
    }

  } catch (error) {
    console.error("❌ Error:", error);
    throw error;
  } finally {
    await mongoose.connection.close();
    console.log("\n👋 Database connection closed");
  }
};

// Запускаємо скрипт
cleanInvalidPosts()
  .then(() => {
    console.log("\n✅ Script completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Script failed:", error);
    process.exit(1);
  });
