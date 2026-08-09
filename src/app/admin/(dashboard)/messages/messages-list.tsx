'use client';

import { useState, useTransition } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { markAsRead, archiveMessage, deleteMessage, markAllAsRead } from "@/modules/contact/admin-actions";

type MessageStatus = "unread" | "read" | "archived";
type FilterTab = "all" | MessageStatus;

interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

interface MessagesListProps {
  messages: Message[];
  unreadCount: number;
}

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMinutes < 1) return "À l'instant";
  if (diffMinutes < 60) return `Il y a ${diffMinutes} minute${diffMinutes > 1 ? "s" : ""}`;
  if (diffHours < 24) return `Il y a ${diffHours} heure${diffHours > 1 ? "s" : ""}`;
  if (diffDays === 1) return "Hier";
  if (diffDays < 7) return `Il y a ${diffDays} jours`;

  const months = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

const statusConfig: Record<MessageStatus, { label: string; className: string }> = {
  unread: { label: "Non lu", className: "bg-blue-100 text-blue-800" },
  read: { label: "Lu", className: "bg-gray-100 text-gray-700" },
  archived: { label: "Archivé", className: "bg-amber-100 text-amber-800" },
};

const filterTabs: { value: FilterTab; label: string }[] = [
  { value: "all", label: "Tous" },
  { value: "unread", label: "Non lus" },
  { value: "read", label: "Lus" },
  { value: "archived", label: "Archivés" },
];

export function MessagesList({ messages, unreadCount }: MessagesListProps) {
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredMessages = activeFilter === "all"
    ? messages
    : messages.filter((msg) => msg.status === activeFilter);

  function handleAction(action: (formData: FormData) => Promise<unknown>, id: string, confirm?: string) {
    if (confirm && !window.confirm(confirm)) return;
    const formData = new FormData();
    formData.append("id", id);
    startTransition(() => {
      action(formData);
    });
  }

  function handleMarkAllAsRead() {
    const formData = new FormData();
    startTransition(() => {
      markAllAsRead(formData);
    });
  }

  return (
    <div className="space-y-4">
      {/* Header avec compteur et action globale */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {unreadCount > 0 ? (
            <span>
              <span className="font-semibold text-blue-600">{unreadCount}</span> message{unreadCount > 1 ? "s" : ""} non lu{unreadCount > 1 ? "s" : ""}
            </span>
          ) : (
            "Aucun message non lu"
          )}
        </p>
        {unreadCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleMarkAllAsRead}
            disabled={isPending}
          >
            Tout marquer comme lu
          </Button>
        )}
      </div>

      {/* Filtres */}
      <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveFilter(tab.value)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              activeFilter === tab.value
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Liste des messages */}
      {filteredMessages.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-gray-500">Aucun message dans cette catégorie.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredMessages.map((msg) => {
            const isExpanded = expandedId === msg.id;
            const config = statusConfig[msg.status];

            return (
              <Card
                key={msg.id}
                className={`cursor-pointer transition-shadow hover:shadow-md ${
                  msg.status === "unread" ? "border-l-4 border-l-blue-500" : ""
                } ${isExpanded ? "ring-1 ring-accent-200" : ""}`}
                onClick={() => setExpandedId(isExpanded ? null : msg.id)}
              >
                {/* En-tête du message */}
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`font-medium ${msg.status === "unread" ? "text-gray-900" : "text-gray-700"}`}>
                        {msg.name}
                      </span>
                      <Badge className={config.className}>
                        {config.label}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-sm text-gray-500">{msg.email}</p>
                    {msg.subject && (
                      <p className={`mt-1 truncate ${msg.status === "unread" ? "font-medium text-gray-900" : "text-gray-700"}`}>
                        {msg.subject}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-gray-400">
                    {formatRelativeDate(msg.createdAt)}
                  </span>
                </div>

                {/* Contenu étendu */}
                {isExpanded && (
                  <div className="mt-4 border-t pt-4" onClick={(e) => e.stopPropagation()}>
                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed">
                        {msg.message}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex gap-2">
                      {msg.status === "unread" && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleAction(markAsRead, msg.id)}
                          disabled={isPending}
                        >
                          Marquer comme lu
                        </Button>
                      )}
                      {msg.status !== "archived" && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleAction(archiveMessage, msg.id)}
                          disabled={isPending}
                        >
                          Archiver
                        </Button>
                      )}
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleAction(deleteMessage, msg.id, "Êtes-vous sûr de vouloir supprimer ce message ? Cette action est irréversible.")}
                        disabled={isPending}
                      >
                        Supprimer
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
