import { each, emit } from "./ready.js";
import { createPart, setText } from "./widgets-3.js";

const WIDGET_SELECTOR = ".pz-widget";
const EMPTY_SELECTOR = ":scope > .pz-widget__empty";
const EMPTY_CLASS = "pz-widget__empty";

const NOTES_LIST_SELECTOR = ".pz-notes__list";
const NOTES_EMPTY_TEXT = "You are all caught up.";
const MARK_ALL_SELECTOR = ":scope > button.pz-widget__action";

const CHAT_LOG_SELECTOR = ".pz-chat__log";
const CHAT_ROLES = ["user", "assistant"];
const DEFAULT_ASSISTANT_NAME = "Assistant";
const DEFAULT_USER_NAME = "You";
const CHAT_EMPTY_TEXT = "Ask a question to start the conversation.";

function emptyParagraph(widget, fallbackText) {
  return createPart("p", EMPTY_CLASS, widget.dataset.pzEmptyText ?? fallbackText);
}

function syncNotesEmptyText(widget, list, isEmpty) {
  const shown = widget.querySelector(EMPTY_SELECTOR);
  if (isEmpty && !shown) list.before(emptyParagraph(widget, NOTES_EMPTY_TEXT));
  if (!isEmpty) shown?.remove();
}

function syncMarkAllButton(widget, itemCount, unreadCount) {
  let button = widget.querySelector(MARK_ALL_SELECTOR);
  if (itemCount === 0) {
    button?.remove();
    return;
  }
  if (!button) {
    button = createPart("button", "pz-btn pz-widget__action", "Mark all read");
    button.type = "button";
    button.dataset.variant = "quiet";
    button.dataset.size = "md";
    widget.append(button);
  }
  button.setAttribute("aria-disabled", String(unreadCount === 0));
}

/** Brings the count badge, the empty text and the "Mark all read" button in line with the list. */
function syncStack(widget, list) {
  const itemCount = list.children.length;
  const unreadCount = list.querySelectorAll(":scope > [data-unread]").length;
  const badge = widget.querySelector(".pz-widget__head .pz-badge");
  if (badge) {
    badge.dataset.tone = unreadCount ? "primary" : "neutral";
    setText(badge, unreadCount ? `${unreadCount} unread` : "None unread");
  }
  syncNotesEmptyText(widget, list, itemCount === 0);
  syncMarkAllButton(widget, itemCount, unreadCount);
}

function dismissNote(widget, list, button) {
  const item = button.closest(".pz-notes__item");
  const neighbour = item.nextElementSibling ?? item.previousElementSibling;
  const fallback = widget.querySelector(".pz-widget__title");
  // Focus moves before the row goes, so the keyboard never lands on the page body.
  (neighbour?.querySelector("button") ?? fallback)?.focus();
  item.remove();
  syncStack(widget, list);
  emit(widget, "dismiss", { id: item.dataset.pzId ?? null, item });
}

function markAllRead(widget, list) {
  const unread = list.querySelectorAll(":scope > [data-unread]");
  if (unread.length === 0) return;
  for (const item of unread) {
    item.removeAttribute("data-unread");
    item.querySelector(".pz-notes__title > .pz-sr")?.remove();
  }
  syncStack(widget, list);
  emit(widget, "markallread", { count: unread.length });
}

/** @param {ParentNode} root */
export function wireNotificationStack(root) {
  each(root, NOTES_LIST_SELECTOR, (list) => {
    const widget = list.closest(WIDGET_SELECTOR);
    if (!widget) {
      console.error("Prism NotificationStack: .pz-notes__list must sit inside a .pz-widget", list);
      return;
    }
    widget.addEventListener("click", (event) => {
      const dismiss = event.target.closest(".pz-notes__dismiss");
      const markAll = widget.querySelector(MARK_ALL_SELECTOR);
      if (dismiss && list.contains(dismiss)) dismissNote(widget, list, dismiss);
      else if (markAll?.contains(event.target)) markAllRead(widget, list);
    });
  });
}

function buildNote({ id, title, body, time, dateTime, isUnread = true }) {
  const item = createPart("li", "pz-notes__item");
  if (id) item.dataset.pzId = id;
  if (isUnread) item.setAttribute("data-unread", "");
  const mark = createPart("span", "pz-notes__mark");
  mark.setAttribute("aria-hidden", "true");
  const heading = createPart("p", "pz-notes__title");
  heading.dir = "auto";
  if (isUnread) heading.append(createPart("span", "pz-sr", "Unread: "));
  heading.append(title);
  const text = document.createElement("div");
  text.append(heading);
  if (body) text.append(Object.assign(createPart("p", "pz-widget__note", body), { dir: "auto" }));
  const stamp = createPart("time", "pz-notes__time", time);
  if (dateTime) stamp.dateTime = dateTime;
  text.append(stamp);
  const dismiss = createPart("button", "pz-notes__dismiss");
  dismiss.type = "button";
  dismiss.setAttribute("aria-label", `Dismiss: ${title}`);
  item.append(mark, text, dismiss);
  return item;
}

/**
 * Adds a notification to the top of a NotificationStack and updates its count.
 * @param {HTMLElement} stack the `.pz-widget` element of a NotificationStack
 * @param {{ id?: string, title: string, body?: string, time: string, dateTime?: string, isUnread?: boolean }} note
 * @returns {HTMLElement} the new list item
 */
export function pushNotification(stack, note) {
  const list = stack.querySelector(NOTES_LIST_SELECTOR);
  if (!list) throw new Error("Prism: pushNotification needs the .pz-widget element of a NotificationStack");
  if (!note?.title || !note.time) throw new TypeError("Prism: a notification needs a title and a time");
  const item = buildNote(note);
  list.prepend(item);
  syncStack(stack, list);
  return item;
}

/** @param {ParentNode} root */
export function wireChatThread(root) {
  each(root, CHAT_LOG_SELECTOR, (log) => {
    const scrollToEnd = () => {
      log.scrollTop = log.scrollHeight;
    };
    // Watching the log keeps the newest message in view however it was added.
    new MutationObserver(scrollToEnd).observe(log, { childList: true, subtree: true, characterData: true });
    scrollToEnd();
  });
}

function chatLogOf(thread) {
  const log = thread.matches(CHAT_LOG_SELECTOR) ? thread : thread.querySelector(CHAT_LOG_SELECTOR);
  if (!log) throw new Error("Prism: expected a ChatThread (.pz-widget containing .pz-chat__log)");
  return log;
}

function authorNameOf(log, role) {
  const { pzAssistantName, pzUserName } = (log.closest(WIDGET_SELECTOR) ?? log).dataset;
  if (role === "user") return pzUserName ?? DEFAULT_USER_NAME;
  return pzAssistantName ?? DEFAULT_ASSISTANT_NAME;
}

const writingMessageOf = (log) => log.querySelector(".pz-chat__caret")?.closest(".pz-chat__message") ?? null;

function buildChatMessage(role, authorName) {
  const message = createPart("div", "pz-chat__message");
  message.dataset.role = role;
  message.append(createPart("p", "pz-chat__author", authorName), createPart("p", "pz-chat__bubble"));
  return message;
}

/**
 * Adds a message to the end of a ChatThread. The log is a live region, so it is read out.
 * @param {HTMLElement} thread the ChatThread `.pz-widget`, or its `.pz-chat__log`
 * @param {{ role: "user" | "assistant", text: string, time?: string }} message
 * @returns {HTMLElement} the new message element
 */
export function appendChatMessage(thread, { role, text, time }) {
  const log = chatLogOf(thread);
  if (!CHAT_ROLES.includes(role)) throw new TypeError(`Prism: chat role must be "user" or "assistant", got "${role}"`);
  log.querySelector(EMPTY_SELECTOR)?.remove();
  const message = buildChatMessage(role, authorNameOf(log, role));
  if (time) message.firstElementChild.append(createPart("span", "pz-chat__time", ` at ${time}`));
  const bubble = message.lastElementChild;
  bubble.dir = "auto";
  bubble.textContent = text;
  log.insertBefore(message, writingMessageOf(log));
  return message;
}

function buildWritingMessage(authorName) {
  const message = buildChatMessage("assistant", authorName);
  const draft = document.createElement("span");
  draft.setAttribute("aria-hidden", "true");
  draft.dir = "auto";
  draft.append(createPart("span", "pz-chat__caret"));
  message.lastElementChild.append(createPart("span", "pz-sr", `${authorName} is writing`), draft);
  return message;
}

function stopWriting(log) {
  writingMessageOf(log)?.remove();
  if (log.children.length > 0) return;
  log.append(emptyParagraph(log.closest(WIDGET_SELECTOR) ?? log, CHAT_EMPTY_TEXT));
}

/**
 * Shows, updates or removes the assistant's "writing" placeholder with its blinking caret.
 * The draft is hidden from screen readers until it arrives as a message via appendChatMessage.
 * @param {HTMLElement} thread the ChatThread `.pz-widget`, or its `.pz-chat__log`
 * @param {string | null} draftText partial reply so far ("" for none yet); null stops writing
 */
export function setChatWriting(thread, draftText) {
  const log = chatLogOf(thread);
  if (draftText === null) {
    stopWriting(log);
    return;
  }
  let message = writingMessageOf(log);
  if (!message) {
    log.querySelector(EMPTY_SELECTOR)?.remove();
    message = log.appendChild(buildWritingMessage(authorNameOf(log, "assistant")));
  }
  const caret = message.querySelector(".pz-chat__caret");
  caret.parentElement.replaceChildren(draftText, caret);
}
