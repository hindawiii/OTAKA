import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase-status";
import {
  decodeGroupDescription,
  encodeGroupDescription,
  generateInviteCode,
  loadGroupMeta,
  saveGroupMeta,
  type GroupJoinPolicy,
} from "@/lib/group-settings";

export type LiveChat = {
  id: string;
  name: string;
  avatar: string;
  color?: string;
  online?: boolean;
  type: "private" | "group" | "bot";
  preview: string;
  time: string;
  lastMessageAt?: string;
  badge?: string;
  isGroup?: boolean;
  isPinned?: boolean;
  isMuted?: boolean;
  isArchived?: boolean;
  description?: string;
  joinPolicy?: GroupJoinPolicy;
  inviteCode?: string;
  isAdmin?: boolean;
  memberIds?: string[];
};

export type LiveMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string | null;
  message_type: "text" | "image" | "video" | "audio" | "sticker" | "file";
  created_at: string;
  is_deleted: boolean;
  is_edited?: boolean;
  is_view_once?: boolean;
  media_url?: string | null;
  reply_to_id?: string | null;
};

const AVATAR_EMOJI = ["あ", "ع", "ن", "س", "ك", "م", "ي", "ر"];
function hashAvatar(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_EMOJI[h % AVATAR_EMOJI.length];
}

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return "أمس";
  return d.toLocaleDateString("ar");
}

export function useLiveChats(userId: string | null) {
  const [chats, setChats] = useState<LiveChat[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId || !isSupabaseConfigured()) {
      setChats([]);
      setLoading(false);
      return;
    }
    setLoading(true);

    const { data: parts } = await supabase
      .from("chat_participants")
      .select("conversation_id, is_pinned, is_muted, is_archived, is_admin")
      .eq("user_id", userId);
    const partMap = new Map((parts ?? []).map((p) => [p.conversation_id, p]));
    const convIds = (parts ?? []).map((p) => p.conversation_id);
    if (convIds.length === 0) {
      setChats([]);
      setLoading(false);
      return;
    }

    const { data: convs } = await supabase
      .from("chat_conversations")
      .select("id, type, name, avatar_url, description, created_by, last_message_at")
      .in("id", convIds)
      .order("last_message_at", { ascending: false });

    const { data: allParts } = await supabase
      .from("chat_participants")
      .select("conversation_id, user_id")
      .in("conversation_id", convIds);

    const otherIds = new Set<string>();
    (allParts ?? []).forEach((p) => {
      if (p.user_id !== userId) otherIds.add(p.user_id);
    });
    const { data: profs } = otherIds.size
      ? await supabase.from("profiles").select("id, display_name, avatar_url, is_online").in("id", [...otherIds])
      : { data: [] as { id: string; display_name: string; avatar_url: string | null; is_online: boolean }[] };
    const profMap = new Map(profs?.map((p) => [p.id, p]) ?? []);

    const previews = new Map<string, string>();
    for (const cid of convIds) {
      const { data: last } = await supabase
        .from("chat_messages")
        .select("content, message_type, is_deleted")
        .eq("conversation_id", cid)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      let preview = "لا رسائل بعد";
      if (last) {
        if (last.is_deleted) preview = "تم حذف هذه الرسالة";
        else if (last.message_type === "text") preview = last.content ?? "";
        else if (last.message_type === "audio") preview = "رسالة صوتية";
        else if (last.message_type === "image") preview = "صورة";
        else preview = "مرفق";
      }
      previews.set(cid, preview);
    }

    const list: LiveChat[] = (convs ?? []).map((c) => {
      const membersHere = (allParts ?? []).filter((p) => p.conversation_id === c.id);
      const other = membersHere.find((m) => m.user_id !== userId);
      const otherProf = other ? profMap.get(other.user_id) : null;
      const myFlags = partMap.get(c.id);
      const isGroup = c.type === "group";
      const decoded = isGroup ? decodeGroupDescription(c.description, c.id) : null;
      const localMeta = isGroup ? loadGroupMeta(c.id) : null;
      const name = isGroup ? c.name || "مجموعة" : otherProf?.display_name || "مستخدم";
      const avatar = isGroup
        ? localMeta?.emblem || c.avatar_url || "م"
        : otherProf?.avatar_url || hashAvatar(other?.user_id || c.id);
      return {
        id: c.id,
        name,
        avatar,
        color: isGroup ? localMeta?.color : undefined,
        type: isGroup ? "group" : "private",
        online: !isGroup && !!otherProf?.is_online,
        preview: previews.get(c.id) || "",
        time: formatTime(c.last_message_at),
        lastMessageAt: c.last_message_at,
        isGroup,
        isPinned: !!myFlags?.is_pinned,
        isMuted: !!myFlags?.is_muted,
        isArchived: !!myFlags?.is_archived,
        description: localMeta?.description ?? decoded?.description,
        joinPolicy: localMeta?.joinPolicy ?? decoded?.joinPolicy,
        inviteCode: localMeta?.inviteCode ?? decoded?.inviteCode,
        isAdmin: isGroup && (!!myFlags?.is_admin || c.created_by === userId),
        memberIds: membersHere.map((m) => m.user_id),
      };
    });
    setChats(list);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!userId || !isSupabaseConfigured()) return;
    const channel = supabase
      .channel(`chats-list:${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "chat_messages" }, () => load())
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_participants", filter: `user_id=eq.${userId}` },
        () => load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, load]);

  return { chats, loading, reload: load };
}

export async function updateParticipantFlags(
  conversationId: string,
  userId: string,
  patch: { is_pinned?: boolean; is_muted?: boolean; is_archived?: boolean; last_read_at?: string },
) {
  if (!isSupabaseConfigured()) return;
  const { error } = await supabase
    .from("chat_participants")
    .update(patch)
    .eq("conversation_id", conversationId)
    .eq("user_id", userId);
  if (error) throw error;
}

export type LiveReaction = {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
};

export type ParticipantProfile = {
  id: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  is_online: boolean;
};

export function useLiveMessages(conversationId: string | null) {
  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [reactions, setReactions] = useState<LiveReaction[]>([]);
  const [readByOthers, setReadByOthers] = useState<Set<string>>(new Set());
  const [profiles, setProfiles] = useState<Record<string, ParticipantProfile>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!conversationId || !isSupabaseConfigured()) {
      setMessages([]);
      setReactions([]);
      setReadByOthers(new Set());
      setProfiles({});
      setLoading(false);
      return;
    }
    setLoading(true);
    let alive = true;

    const loadAll = async () => {
      const [{ data: msgData }, { data: partData }] = await Promise.all([
        supabase
          .from("chat_messages")
          .select("*")
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: true })
          .limit(200),
        supabase
          .from("chat_participants")
          .select("user_id")
          .eq("conversation_id", conversationId),
      ]);
      if (!alive) return;

      const msgs = (msgData ?? []) as LiveMessage[];
      setMessages(msgs);

      const userIds = [...new Set((partData ?? []).map((p) => p.user_id))];
      if (userIds.length > 0) {
        const { data: profData } = await supabase
          .from("profiles")
          .select("id, display_name, avatar_url, bio, is_online")
          .in("id", userIds);
        if (alive && profData) {
          const map: Record<string, ParticipantProfile> = {};
          for (const p of profData) map[p.id] = p;
          setProfiles(map);
        }
      }

      const msgIds = msgs.map((m) => m.id);
      if (msgIds.length > 0) {
        const [{ data: reactData }, { data: readData }] = await Promise.all([
          supabase
            .from("chat_message_reactions")
            .select("id, message_id, user_id, emoji")
            .in("message_id", msgIds),
          supabase
            .from("chat_message_reads")
            .select("message_id, user_id")
            .in("message_id", msgIds),
        ]);
        if (alive) {
          setReactions((reactData ?? []) as LiveReaction[]);
          setReadByOthers(new Set((readData ?? []).map((r) => `${r.message_id}:${r.user_id}`)));
        }
      }
      if (alive) setLoading(false);
    };

    void loadAll();

    const channel = supabase
      .channel(`msgs:${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          setMessages((prev) => {
            if (prev.some((m) => m.id === (payload.new as LiveMessage).id)) return prev;
            return [...prev, payload.new as LiveMessage];
          });
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "chat_messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === (payload.new as LiveMessage).id ? (payload.new as LiveMessage) : m)),
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_message_reactions" },
        () => {
          void loadAll();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_message_reads" },
        () => {
          void loadAll();
        },
      )
      .subscribe();

    return () => {
      alive = false;
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  return { messages, reactions, readByOthers, profiles, loading };
}

export async function sendTextMessage(
  conversationId: string,
  senderId: string,
  content: string,
  replyToId?: string,
  viewOnce?: boolean,
) {
  const { data, error } = await supabase
    .from("chat_messages")
    .insert({
      conversation_id: conversationId,
      sender_id: senderId,
      content,
      message_type: "text",
      reply_to_id: replyToId ?? null,
      is_view_once: !!viewOnce,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function editTextMessage(messageId: string, content: string) {
  const { error } = await supabase
    .from("chat_messages")
    .update({ content, is_edited: true, updated_at: new Date().toISOString() })
    .eq("id", messageId);
  if (error) throw error;
}

export async function softDeleteMessage(messageId: string) {
  const { error } = await supabase
    .from("chat_messages")
    .update({ is_deleted: true, updated_at: new Date().toISOString() })
    .eq("id", messageId);
  if (error) throw error;
}

export async function toggleMessageReaction(messageId: string, userId: string, emoji: string) {
  const { data: existingRows } = await supabase
    .from("chat_message_reactions")
    .select("id, emoji")
    .eq("message_id", messageId)
    .eq("user_id", userId);

  const rows = existingRows ?? [];
  const sameEmojiExists = rows.some((row) => row.emoji === emoji);

  if (rows.length > 0) {
    const { error: delError } = await supabase
      .from("chat_message_reactions")
      .delete()
      .eq("message_id", messageId)
      .eq("user_id", userId);
    if (delError) throw delError;
  }

  if (sameEmojiExists) return;

  const { error } = await supabase
    .from("chat_message_reactions")
    .insert({ message_id: messageId, user_id: userId, emoji });
  if (error) throw error;
}

export async function markConversationRead(conversationId: string, userId: string, messageIds: string[]) {
  await supabase
    .from("chat_participants")
    .update({ last_read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .eq("user_id", userId);

  if (messageIds.length > 0) {
    await supabase
      .from("chat_message_reads")
      .upsert(
        messageIds.map((message_id) => ({ message_id, user_id: userId })),
        { onConflict: "message_id,user_id", ignoreDuplicates: true },
      );
  }
}

export async function startPrivateChat(myId: string, otherId: string): Promise<string> {
  const { data: mine } = await supabase.from("chat_participants").select("conversation_id").eq("user_id", myId);
  const myConvIds = (mine ?? []).map((p) => p.conversation_id);
  if (myConvIds.length) {
    const { data: theirs } = await supabase
      .from("chat_participants")
      .select("conversation_id, chat_conversations!inner(type)")
      .in("conversation_id", myConvIds)
      .eq("user_id", otherId);
    const shared = (theirs ?? []).find(
      (t) => (t as unknown as { chat_conversations: { type: string } }).chat_conversations.type === "private",
    );
    if (shared) return shared.conversation_id;
  }
  const { data: conv, error } = await supabase
    .from("chat_conversations")
    .insert({ type: "private", created_by: myId })
    .select()
    .single();
  if (error) throw error;
  const { error: pErr } = await supabase.from("chat_participants").insert([
    { conversation_id: conv.id, user_id: myId },
    { conversation_id: conv.id, user_id: otherId },
  ]);
  if (pErr) throw pErr;
  return conv.id;
}

export type CreateGroupOptions = {
  name: string;
  description?: string;
  avatar?: string;
  color?: string;
  joinPolicy?: GroupJoinPolicy;
  inviteCode?: string;
  memberIds: string[];
};

export async function createGroupChat(
  myId: string,
  options: CreateGroupOptions,
): Promise<{
  id: string;
  name: string;
  avatar: string;
  color?: string;
  description?: string;
  joinPolicy: GroupJoinPolicy;
  inviteCode: string;
}> {
  const cleanName = options.name.trim() || "مجموعة جديدة";
  const joinPolicy: GroupJoinPolicy = options.joinPolicy ?? "direct";
  const inviteCode = options.inviteCode?.trim() || generateInviteCode(cleanName);
  const avatar = options.avatar?.trim() || cleanName[0]?.toUpperCase() || "م";
  const encodedDesc = encodeGroupDescription(options.description || "", joinPolicy, inviteCode);

  const { data: conv, error } = await supabase
    .from("chat_conversations")
    .insert({
      type: "group",
      name: cleanName,
      avatar_url: avatar,
      description: encodedDesc,
      created_by: myId,
    })
    .select()
    .single();
  if (error) throw error;

  const uniqueIds = [...new Set(options.memberIds.filter((id) => id && id !== myId))];
  const rows = [
    { conversation_id: conv.id, user_id: myId, is_admin: true },
    ...uniqueIds.map((uid) => ({ conversation_id: conv.id, user_id: uid, is_admin: false })),
  ];
  const { error: pErr } = await supabase.from("chat_participants").insert(rows);
  if (pErr) throw pErr;

  saveGroupMeta(conv.id, {
    description: options.description?.trim() || "",
    joinPolicy,
    inviteCode,
    color: options.color,
    emblem: avatar,
    pendingRequests: [],
  });

  return {
    id: conv.id,
    name: cleanName,
    avatar,
    color: options.color,
    description: options.description?.trim() || "",
    joinPolicy,
    inviteCode,
  };
}

export async function listOtherProfiles(myId: string) {
  const { data } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url, is_online")
    .neq("id", myId)
    .order("display_name")
    .limit(50);
  return data ?? [];
}
