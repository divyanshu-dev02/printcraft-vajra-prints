"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import type { AppNotificationItem } from "@/lib/shopStore";

export default function NotificationBell() {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const currentUser = useAuthStore((s) => s.currentUser);
  const userId = currentUser?.userId || "guest";

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!mounted) return;
    let active = true;
    fetch(`/api/shop/notifications?userId=${encodeURIComponent(userId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (active && d.success) {
          setNotifications(d.notifications || []);
          setUnreadCount(d.unreadCount || 0);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [mounted, userId]);

  const handleMarkAllRead = async () => {
    await fetch("/api/shop/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  if (!mounted) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        title="Notifications"
        className="relative inline-flex items-center justify-center h-9 w-9 rounded-lg hover:bg-[#ECE6D8] text-[#12161A] transition"
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E5DEC9] rounded-2xl shadow-2xl z-50 overflow-hidden">
          <div className="px-4 py-3 bg-[#FAF7F0] border-b border-[#E8E2D5] flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#12161A]">
              Notifications
            </span>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-[11px] font-semibold text-[#B38F4D] hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-[#E8E2D5]">
            {notifications.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#6B6354]">No notifications yet.</p>
            ) : (
              notifications.slice(0, 8).map((n) => (
                <Link
                  key={n.id}
                  href={n.linkUrl || "/shop"}
                  onClick={() => setOpen(false)}
                  className={`block p-3.5 hover:bg-[#FAF7F0] transition ${
                    !n.isRead ? "bg-amber-50/40" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#12161A]">{n.title}</span>
                    {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#D4AF37] shrink-0" />}
                  </div>
                  <p className="text-[11px] text-[#5A5346] mt-0.5 line-clamp-2">{n.message}</p>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
