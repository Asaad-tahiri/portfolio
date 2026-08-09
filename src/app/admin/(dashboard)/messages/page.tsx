import { Metadata } from "next";
import { getContactMessages, getUnreadCount } from "@/modules/contact/admin-queries";
import { MessagesList } from "./messages-list";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Messages — Administration",
};

export default async function MessagesPage() {
  const [messages, unreadCount] = await Promise.all([
    getContactMessages("all"),
    getUnreadCount(),
  ]);

  const serializedMessages = messages.map((msg) => ({
    id: msg.id,
    name: msg.name,
    email: msg.email,
    subject: msg.subject ?? "",
    message: msg.message,
    status: msg.status as "unread" | "read" | "archived",
    createdAt: msg.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Messages de contact</h1>
      <MessagesList messages={serializedMessages} unreadCount={unreadCount} />
    </div>
  );
}
