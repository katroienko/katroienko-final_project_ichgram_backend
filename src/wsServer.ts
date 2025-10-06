import { Server as WsServer, Socket } from "socket.io";
import { createServer, Server } from "node:http";

import Order from "./db/Order";
import { createMessage } from "./services/messages.service";

// Генерує унікальний roomId для двох користувачів
const getRoomId = (userId1: string, userId2: string): string => {
  return [userId1, userId2].sort().join('-');
};

const startWebsocketServer = (): void => {
    const httpServer: Server = createServer();

    const wsServer = new WsServer(httpServer, {
      cors: {
        origin: "*",
      },
    });

    wsServer.on("connection", (socket: Socket): void => {
      console.log("New frontend connected:", socket.id);

      // Користувач приєднується до кімнати чату
      socket.on("join_room", ({ userId, otherUserId }: { userId: string; otherUserId: string }) => {
        const roomId = getRoomId(userId, otherUserId);
        socket.join(roomId);
        console.log(`User ${userId} joined room ${roomId}`);
      });

      // Користувач відправляє повідомлення
      socket.on("send_message", async (data: { sender: string; recipient: string; text: string }) => {
        try {
          const { sender, recipient, text } = data;

          // Зберігаємо повідомлення в базу
          const message = await createMessage({
            sender,
            recipient,
            text
          });

          // Відправляємо повідомлення в кімнату
          const roomId = getRoomId(sender, recipient);
          wsServer.to(roomId).emit("receive_message", message);

          console.log(`Message sent in room ${roomId}`);
        } catch (error) {
          console.error('Error sending message:', error);
          socket.emit("message_error", { error: "Failed to send message" });
        }
      });

      // Користувач друкує
      socket.on("typing", ({ userId, otherUserId, isTyping }: { userId: string; otherUserId: string; isTyping: boolean }) => {
        const roomId = getRoomId(userId, otherUserId);
        socket.to(roomId).emit("user_typing", { userId, isTyping });
      });

      socket.on("disconnect", (): void => {
          console.log("User disconnected:", socket.id);
      });
    });

    // Orders updates
    Order.watch().on("change", data => {
        wsServer.emit("orderUpdated", data);
    });

    const wsPort: number = Number(process.env.SOCKET_PORT) || 5001;

    httpServer.listen(wsPort, () =>
      console.log(`Websocket server running on port ${wsPort}`)
    );
}

export default startWebsocketServer;

