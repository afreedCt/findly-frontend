import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import UserHeader from "../components/UserHeader";
import {
  getConversationAPI,
  getConversationsAPI,
  sendConversationMessageAPI,
  updateHandoffAPI,
} from "../server/allAPI";
import SERVER_URL from "../server/server";
import { getRealtimeSocket } from "../server/realtime";
import { userContext } from "../context/userContext";
import "./conversations.css";

const tokenHeaders = () => ({
  authorization: `Bearer ${sessionStorage.getItem("token")}`,
});
const idOf = (value) => String(value?._id || value || "");
const messageKey = (message) =>
  message._id
    ? `id:${message._id}`
    : message.clientMessageId
      ? `client:${message.clientMessageId}`
      : `${message.createdAt}-${message.text}`;
const dayLabel = (date) =>
  new Date(date).toLocaleDateString([], {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function Conversations() {
  const { id } = useParams();
  const { user } = useContext(userContext);
  const [rows, setRows] = useState([]);
  const [conversation, setConversation] = useState(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [handoffBusy, setHandoffBusy] = useState(false);
  const [olderBusy, setOlderBusy] = useState(false);
  const [hasOlder, setHasOlder] = useState(false);
  const [meetingNotes, setMeetingNotes] = useState("");
  const [typingUser, setTypingUser] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const panelRef = useRef(null);
  const socketRef = useRef(null);
  const pageRef = useRef(1);
  const olderLoadingRef = useRef(false);
  const nearBottomRef = useRef(true);
  const typingTimerRef = useRef(null);
  const outgoingTypingTimerRef = useRef(null);
  const scrollRestoreRef = useRef(null);
  const firstLoadRef = useRef(true);

  const fetchRows = useCallback(async () => {
    const response = await getConversationsAPI(tokenHeaders());
    setRows(response.data.conversations || []);
  }, []);
  const fetchConversation = useCallback(
    async (page = 1) => {
      if (!id) return null;
      const response = await getConversationAPI(id, tokenHeaders(), {
        page,
        limit: 30,
      });
      const next = response.data.conversation;
      if (page === 1) {
        setConversation(next);
        setHasOlder((next.messages || []).length === 30);
      }
      return next;
    },
    [id],
  );
  const syncConversation = useCallback(async () => {
    if (!id) return null;
    const response = await getConversationAPI(id, tokenHeaders(), {
      page: 1,
      limit: 30,
    });
    const latest = response.data.conversation;
    setConversation((current) => {
      if (!current) return latest;
      const combined = new Map(
        [...current.messages, ...(latest.messages || [])].map((message) => [
          messageKey(message),
          message,
        ]),
      );
      return {
        ...current,
        ...latest,
        messages: [...combined.values()].sort(
          (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
        ),
      };
    });
    return latest;
  }, [id]);

  useEffect(() => {
    let alive = true;
    firstLoadRef.current = true;
    pageRef.current = 1;
    setLoading(true);
    setConversation(null);
    Promise.all([fetchRows(), fetchConversation()])
      .catch((error) => {
        if (alive)
          toast.error(
            error.response?.data?.message || "Could not load conversations",
          );
      })
      .finally(() => {
        if (alive) {
          setLoading(false);
          firstLoadRef.current = false;
        }
      });
    return () => {
      alive = false;
    };
  }, [fetchRows, fetchConversation]);

  const finder = idOf(conversation?.finderId) === idOf(user?._id);
  const handoff = conversation?.handoff || {};
  const readOnly =
    Boolean(conversation?.readOnlyAt) ||
    !["approved", "handover_pending", "disputed"].includes(
      conversation?.claimStatus,
    );
  const other = finder ? conversation?.claimantId : conversation?.finderId;
  const otherId = idOf(other);
  const messages = useMemo(() => conversation?.messages || [], [conversation]);
  const status = handoff.status || "not_started";

  const appendMessage = useCallback((incoming, countAsNew = false) => {
    if (!incoming) return;
    setConversation((current) => {
      if (!current) return current;
      const key = messageKey(incoming);
      const index = current.messages.findIndex(
        (item) =>
          messageKey(item) === key ||
          (incoming.clientMessageId &&
            item.clientMessageId === incoming.clientMessageId),
      );
      if (index >= 0) {
        const updated = current.messages.slice();
        updated[index] = {
          ...updated[index],
          ...incoming,
          _clientStatus: "sent",
        };
        return { ...current, messages: updated };
      }
      return { ...current, messages: [...current.messages, incoming] };
    });
    if (countAsNew && !nearBottomRef.current) setNewCount((count) => count + 1);
  }, []);

  useEffect(() => {
    if (!id) return undefined;
    const socket = getRealtimeSocket();
    if (!socket) return undefined;
    socketRef.current = socket;
    const joinRoom = () =>
      socket.emit("conversation:join", { conversationId: id }, (result) => {
        if (result?.ok)
          Promise.all([syncConversation(), fetchRows()]).catch(() => {});
        else toast.error(result?.message || "Could not join this conversation");
      });
    const onMessage = (message) => {
      const incoming = idOf(message.senderId) !== idOf(user?._id);
      appendMessage(message, incoming);
      fetchRows().catch(() => {});
      if (incoming) syncConversation().catch(() => {});
    };
    const onRead = ({ readerId, messageIds }) => {
      setConversation((current) =>
        current
          ? {
              ...current,
              messages: current.messages.map((message) =>
                messageIds?.some(
                  (messageId) => idOf(messageId) === idOf(message._id),
                )
                  ? {
                      ...message,
                      readBy: [...(message.readBy || []), readerId],
                    }
                  : message,
              ),
            }
          : current,
      );
    };
    const onUpdate = () =>
      Promise.all([syncConversation(), fetchRows()]).catch(() => {});
    const onTyping = (event) => {
      if (event.conversationId !== id || idOf(event.userId) === idOf(user?._id))
        return;
      setTypingUser(Boolean(event.isTyping));
      window.clearTimeout(typingTimerRef.current);
      if (event.isTyping)
        typingTimerRef.current = window.setTimeout(
          () => setTypingUser(false),
          3500,
        );
    };
    const onConnect = () => {
      setSocketConnected(true);
      joinRoom();
    };
    const onDisconnect = () => setSocketConnected(false);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("message:new", onMessage);
    socket.on("messages:read", onRead);
    socket.on("handoff:updated", onUpdate);
    socket.on("claim:updated", onUpdate);
    socket.on("conversation:typing", onTyping);
    setSocketConnected(socket.connected);
    if (socket.connected) joinRoom();
    return () => {
      socket.emit("conversation:leave", { conversationId: id });
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("message:new", onMessage);
      socket.off("messages:read", onRead);
      socket.off("handoff:updated", onUpdate);
      socket.off("claim:updated", onUpdate);
      socket.off("conversation:typing", onTyping);
      window.clearTimeout(typingTimerRef.current);
      window.clearTimeout(outgoingTypingTimerRef.current);
      socketRef.current = null;
    };
  }, [
    appendMessage,
    fetchConversation,
    fetchRows,
    id,
    syncConversation,
    user?._id,
  ]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !messages.length) return;
    if (scrollRestoreRef.current !== null) {
      panel.scrollTop =
        scrollRestoreRef.current.top +
        (panel.scrollHeight - scrollRestoreRef.current.height);
      scrollRestoreRef.current = null;
    } else if (firstLoadRef.current || nearBottomRef.current) {
      panel.scrollTop = panel.scrollHeight;
      setNewCount(0);
    }
  }, [messages.length]);

  const loadOlder = async () => {
    const panel = panelRef.current;
    if (!id || olderLoadingRef.current || !hasOlder || !panel) return;
    olderLoadingRef.current = true;
    setOlderBusy(true);
    const page = pageRef.current + 1;
    const oldHeight = panel.scrollHeight;
    const oldTop = panel.scrollTop;
    try {
      const older = await fetchConversation(page);
      const olderRows = older?.messages || [];
      if (!olderRows.length) setHasOlder(false);
      else {
        pageRef.current = page;
        setConversation((current) => {
          if (!current) return current;
          const unique = new Map(
            [...olderRows, ...current.messages].map((message) => [
              messageKey(message),
              message,
            ]),
          );
          return {
            ...current,
            messages: [...unique.values()].sort(
              (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
            ),
          };
        });
        scrollRestoreRef.current = { top: oldTop, height: oldHeight };
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not load older messages",
      );
    } finally {
      olderLoadingRef.current = false;
      setOlderBusy(false);
    }
  };

  const sendMessage = async (
    messageText,
    clientMessageId = crypto.randomUUID(),
  ) => {
    const clean = messageText.trim();
    if (!clean || sending || readOnly) return;
    setSending(true);
    const optimistic = {
      senderId: user?._id,
      text: clean,
      createdAt: new Date().toISOString(),
      clientMessageId,
      readBy: [user?._id],
      _clientStatus: "sending",
    };
    appendMessage(optimistic);
    setText("");
    try {
      const socket = socketRef.current;
      let saved;
      if (socket?.connected) {
        try {
          const result = await new Promise((resolve, reject) =>
            socket
              .timeout(10000)
              .emit(
                "conversation:send",
                { conversationId: id, text: clean, clientMessageId },
                (timeoutError, response) =>
                  timeoutError ? reject(timeoutError) : resolve(response),
              ),
          );
          if (!result?.ok)
            throw new Error(result?.message || "Message could not be sent");
          saved = result.message;
        } catch {
          const response = await sendConversationMessageAPI(
            id,
            { text: clean, clientMessageId },
            tokenHeaders(),
          );
          saved = response.data.message;
        }
      } else {
        const response = await sendConversationMessageAPI(
          id,
          { text: clean, clientMessageId },
          tokenHeaders(),
        );
        saved = response.data.message;
      }
      appendMessage(saved);
      scrollToLatest();
    } catch (error) {
      setConversation((current) =>
        current
          ? {
              ...current,
              messages: current.messages.map((message) =>
                message.clientMessageId === clientMessageId
                  ? { ...message, _clientStatus: "failed" }
                  : message,
              ),
            }
          : current,
      );
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Message failed. Retry when connected.",
      );
    } finally {
      setSending(false);
    }
  };

  const send = (event) => {
    event?.preventDefault();
    void sendMessage(text);
  };
  const act = async (action, notes = "") => {
    setHandoffBusy(true);
    try {
      await updateHandoffAPI(
        id,
        { action, meetingNotes: notes },
        tokenHeaders(),
      );
      await Promise.all([fetchConversation(), fetchRows()]);
      toast.success("Handoff updated");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not update the handoff",
      );
    } finally {
      setHandoffBusy(false);
    }
  };
  const onComposerChange = (value) => {
    setText(value);
    const socket = socketRef.current;
    if (socket?.connected && !readOnly) {
      socket.emit("conversation:typing", {
        conversationId: id,
        isTyping: Boolean(value.trim()),
      });
      window.clearTimeout(outgoingTypingTimerRef.current);
      outgoingTypingTimerRef.current = window.setTimeout(
        () =>
          socket.emit("conversation:typing", {
            conversationId: id,
            isTyping: false,
          }),
        1200,
      );
    }
  };
  const scrollToLatest = () => {
    if (panelRef.current)
      panelRef.current.scrollTop = panelRef.current.scrollHeight;
    nearBottomRef.current = true;
    setNewCount(0);
  };

  const renderMessages = () => {
    let previousDay = "";
    return messages.map((message) => {
      const own = idOf(message.senderId) === idOf(user?._id);
      const day = dayLabel(message.createdAt);
      const separator = day !== previousDay;
      previousDay = day;
      const isRead =
        own && message.readBy?.some((readerId) => idOf(readerId) === otherId);
      return (
        <div key={messageKey(message)}>
          {separator && (
            <div className="message-date">
              <span>{day}</span>
            </div>
          )}
          <div className={`message-row ${own ? "outgoing" : "incoming"}`}>
            <div className="message-bubble">
              <div>{message.text}</div>
              <time>
                {new Date(message.createdAt).toLocaleTimeString([], {
                  hour: "numeric",
                  minute: "2-digit",
                })}{" "}
                {own && (
                  <span
                    className={
                      message._clientStatus === "failed" ? "text-danger" : ""
                    }
                  >
                    {message._clientStatus === "sending"
                      ? " · Sending"
                      : message._clientStatus === "failed"
                        ? " · Failed"
                        : isRead
                          ? " · Read"
                          : " · Sent"}
                  </span>
                )}
              </time>
              {own && message._clientStatus === "failed" && (
                <Button
                  size="sm"
                  variant="link"
                  className="retry-message"
                  disabled={sending}
                  onClick={() =>
                    sendMessage(message.text, message.clientMessageId)
                  }
                >
                  Retry
                </Button>
              )}
            </div>
          </div>
        </div>
      );
    });
  };

  return (
    <div className="commonBg conversation-page">
      <UserHeader />
      <main
        className={`conversation-shell ${id ? "has-selected-conversation" : "no-selected-conversation"}`}
      >
        <aside className="conversation-list">
          <div className="conversation-list-title">Conversations</div>
          {loading && !rows.length ? (
            <div className="p-3">
              <Spinner size="sm" /> Loading
            </div>
          ) : rows.length ? (
            rows.map((row) => (
              <Link
                key={row._id}
                className={`conversation-list-row ${id === row._id ? "selected" : ""}`}
                to={`/conversations/${row._id}`}
              >
                <img
                  src={
                    row.postId?.postImage
                      ? `${SERVER_URL}/uploads/${row.postId.postImage}`
                      : ""
                  }
                  alt=""
                />
                <span>
                  <strong>{row.postId?.title || "Item conversation"}</strong>
                  <small>
                    {row.claimantId?.username || "Claimant"} ·{" "}
                    {row.handoff?.status || "Not started"}
                  </small>
                </span>
                {row.unreadCount > 0 && (
                  <b className="conversation-unread">{row.unreadCount}</b>
                )}
              </Link>
            ))
          ) : (
            <p className="p-3 text-muted mb-0">
              No conversations yet. Approved claims appear here.
            </p>
          )}
        </aside>
        {!id ? (
          <section className="conversation-panel conversation-placeholder">
            Select a conversation to coordinate an item return.
          </section>
        ) : loading && !conversation ? (
          <section className="conversation-panel d-flex justify-content-center align-items-center">
            <Spinner />
          </section>
        ) : !conversation ? (
          <section className="conversation-panel conversation-placeholder">
            Conversation unavailable.{" "}
            <Link to="/claims">Review your claims</Link>
          </section>
        ) : (
          <section className="conversation-panel">
            <header className="conversation-header">
              <Link
                to="/conversations"
                className="conversation-back"
                aria-label="Back to conversations"
              >
                ‹
              </Link>
              <img
                src={
                  other?.profilePic
                    ? `${SERVER_URL}/uploads/${other.profilePic}`
                    : ""
                }
                alt=""
              />
              <div>
                <strong>{other?.username || "Findly member"}</strong>
                <small>
                  <Link to={`/view-post/${idOf(conversation.postId)}`}>
                    {conversation.postId?.title || "Item return"}
                  </Link>{" "}
                  · Claim {conversation.claimStatus || "approved"}
                  {typingUser ? " · typing…" : ""}
                </small>
              </div>
              <span
                className={`badge ${socketConnected ? "text-bg-success" : "text-bg-warning"}`}
              >
                {socketConnected ? "Live" : "Reconnecting"}
              </span>
              <span className="badge text-bg-light">
                {status.replaceAll("_", " ")}
              </span>
            </header>
            {conversation.readOnlyAt && (
              <div className="alert alert-warning m-3 mb-0">
                Approval was withdrawn. This conversation is preserved for
                reference and is read-only.
              </div>
            )}
            <div className="conversation-safety">
              <strong>Safe return:</strong> meet in a public place. Never share
              passwords, OTPs, banking credentials, or your home address.
            </div>
            <div
              className="conversation-messages"
              ref={panelRef}
              onScroll={(event) => {
                const panel = event.currentTarget;
                nearBottomRef.current =
                  panel.scrollHeight - panel.scrollTop - panel.clientHeight <
                  100;
                if (panel.scrollTop < 45 && hasOlder && !olderBusy)
                  void loadOlder();
                if (nearBottomRef.current) setNewCount(0);
              }}
              aria-live="polite"
            >
              {olderBusy && (
                <div className="text-center small text-muted py-1">
                  <Spinner size="sm" /> Loading earlier messages
                </div>
              )}
              {messages.length ? (
                renderMessages()
              ) : (
                <div className="conversation-empty">
                  No messages yet. Use this private conversation to coordinate
                  safely.
                </div>
              )}
            </div>
            {newCount > 0 && (
              <Button
                className="scroll-latest"
                size="sm"
                onClick={scrollToLatest}
              >
                {newCount} new message{newCount === 1 ? "" : "s"} · Latest ↓
              </Button>
            )}
            <section className="handoff-box">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                <strong>Item handoff</strong>
                <span className="badge text-bg-secondary">
                  {status.replaceAll("_", " ")}
                </span>
              </div>
              <div className="handoff-confirmations">
                Finder gave item:{" "}
                {handoff.finderGivenAt ? "Confirmed" : "Waiting"} · Claimant
                received item:{" "}
                {handoff.claimantReceivedAt ? "Confirmed" : "Waiting"}
              </div>
              {finder && ["not_started", "cancelled"].includes(status) && (
                <div className="d-flex gap-2 mt-2">
                  <Form.Control
                    value={meetingNotes}
                    onChange={(event) => setMeetingNotes(event.target.value)}
                    placeholder="Public meeting place and time (optional)"
                    maxLength={1000}
                  />
                  <Button
                    disabled={handoffBusy}
                    onClick={() => act("propose", meetingNotes)}
                  >
                    Propose handoff
                  </Button>
                </div>
              )}
              {!finder && status === "proposed" && (
                <Button
                  className="mt-2"
                  disabled={handoffBusy}
                  onClick={() => act("accept")}
                >
                  Accept handoff proposal
                </Button>
              )}
              {finder && status === "agreed" && (
                <Button
                  className="mt-2"
                  disabled={handoffBusy}
                  onClick={() => act("confirm_given")}
                >
                  Confirm item given
                </Button>
              )}
              {!finder &&
                status === "awaiting_confirmation" &&
                handoff.finderGivenAt &&
                !handoff.claimantReceivedAt && (
                  <Button
                    className="mt-2"
                    disabled={handoffBusy}
                    onClick={() => act("confirm_received")}
                  >
                    Confirm item received
                  </Button>
                )}
              {finder &&
                ["proposed", "agreed"].includes(status) &&
                !handoff.finderGivenAt && (
                  <Button
                    variant="outline-secondary"
                    className="mt-2 ms-2"
                    disabled={handoffBusy}
                    onClick={() => act("cancel")}
                  >
                    Cancel handoff
                  </Button>
                )}
              {!["completed", "cancelled", "disputed", "not_started"].includes(
                status,
              ) && (
                <Button
                  variant="outline-danger"
                  className="mt-2 ms-2"
                  disabled={handoffBusy}
                  onClick={() => act("dispute")}
                >
                  Report a problem
                </Button>
              )}
              {status === "completed" && (
                <div className="alert alert-success mt-2 mb-0">
                  Both confirmations are recorded. The item is marked returned.
                </div>
              )}
            </section>
            <Form className="conversation-composer" onSubmit={send}>
              <Form.Control
                as="textarea"
                rows={1}
                value={text}
                onChange={(event) => onComposerChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    send();
                  }
                }}
                placeholder={
                  readOnly
                    ? "This conversation is read-only"
                    : "Write a message…"
                }
                maxLength={3000}
                disabled={readOnly || sending}
                aria-label="Message"
              />
              <Button
                type="submit"
                disabled={readOnly || sending || !text.trim()}
              >
                {sending ? <Spinner size="sm" /> : "Send"}
              </Button>
            </Form>
          </section>
        )}
      </main>
    </div>
  );
}
