// <pz-notification-stack> and <pz-chat-thread>: the two widgets whose lists grow and shrink in place.
import { appendChatMessage, pushNotification, setChatWriting } from "../../html/src/widgets.js";
import { define, el } from "./base.js";
import { WIDGET_PROPS, WidgetElement, emptyNote, initWithCore, widgetHead } from "./widgets-parts.js";

const NOTES_EMPTY_TEXT = "You are all caught up.";
const NOTES_LIST_SELECTOR = ".pz-notes__list";
const NOTES_EVENTS = ["pz:dismiss", "pz:markallread"];
const CHAT_EMPTY_TEXT = "Ask a question to start the conversation.";

const noteKey = (note) =>
  JSON.stringify([note.id, note.title, note.body, note.time, note.dateTime, Boolean(note.isUnread)]);
const messageKey = (message) => JSON.stringify([message.role, message.text, message.time]);

function isSameList(first, second, keyOf) {
  return first.length === second.length && first.every((entry, index) => keyOf(entry) === keyOf(second[index]));
}

/** Notifications with unread markers, a running count, per-item dismiss and "Mark all read". */
class NotificationStack extends WidgetElement {
  static props = { ...WIDGET_PROPS, items: "json" };

  /** @type {WeakMap<Element, object>} the notification each list item was built from */
  #notes = new WeakMap();

  render() {
    if (!this.hasRequired(["title"])) return [];
    const items = this.getProp("items") ?? [];
    const heading = this.titleHeading({ tabindex: "-1" });
    const badge = el("span", { class: "pz-badge", "data-tone": "neutral", "aria-live": "polite" }, "None unread");
    const stack = this.surface(
      heading,
      { "data-pz-empty-text": this.getProp("emptyText") },
      widgetHead(heading, badge),
      items.length === 0 && emptyNote(this.emptyLabel(NOTES_EMPTY_TEXT)),
      el("ul", { class: "pz-notes__list" }),
    );
    this.#push(stack, items);
    return stack;
  }

  /** pushNotification builds each row and keeps the badge, empty text and "Mark all read" in line. */
  #push(stack, items) {
    for (const note of [...items].reverse()) {
      const row = pushNotification(stack, { ...note, isUnread: Boolean(note.isUnread) });
      this.#notes.set(row, note);
    }
  }

  /** What is on screen now, as `items` data. */
  #shownItems() {
    const rows = [...(this.querySelector(NOTES_LIST_SELECTOR)?.children ?? [])];
    return rows
      .filter((row) => this.#notes.has(row))
      .map((row) => ({ ...this.#notes.get(row), isUnread: row.hasAttribute("data-unread") }));
  }

  /** After a dismiss or "Mark all read", `items` follows the list, so a re-render does not undo it. */
  rendered() {
    for (const name of NOTES_EVENTS) {
      this.firstElementChild?.addEventListener(name, () => {
        const items = this.#shownItems();
        this.quietly(() => this.setProp("items", items));
      });
    }
  }

  /** New notifications at the top of `items` are pushed in place; any other change re-renders. */
  update(name) {
    if (super.update(name)) return true;
    const stack = this.firstElementChild;
    if (name !== "items" || !stack) return false;
    const next = this.getProp("items") ?? [];
    const shown = this.#shownItems();
    const addedCount = next.length - shown.length;
    if (addedCount <= 0 || !isSameList(next.slice(addedCount), shown, noteKey)) return false;
    this.#push(stack, next.slice(0, addedCount));
    return true;
  }
}

/** Conversation with an assistant: a scrolling live log, a writing state and a slot for the composer. */
class ChatThread extends WidgetElement {
  static init = initWithCore;
  static props = {
    ...WIDGET_PROPS,
    messages: "json",
    isAssistantWriting: "boolean",
    draftText: "string",
    assistantName: "string",
    userName: "string",
  };

  /** The messages in the log, to tell an appended message from a replaced list. */
  #shown = [];

  render() {
    if (!this.hasRequired(["title"])) return [];
    const messages = this.getProp("messages") ?? [];
    const heading = this.titleHeading();
    const names = {
      "data-pz-assistant-name": this.getProp("assistantName"),
      "data-pz-user-name": this.getProp("userName"),
      "data-pz-empty-text": this.getProp("emptyText"),
    };
    const logAttributes = { role: "log", "aria-live": "polite", "aria-labelledby": heading.id, tabindex: "0" };
    const thread = this.surface(
      heading,
      names,
      heading,
      el("div", { class: "pz-chat__log", ...logAttributes }, emptyNote(this.emptyLabel(CHAT_EMPTY_TEXT))),
      this.hasSlotted("composer") && el("div", { class: "pz-chat__composer" }, this.slotted("composer")),
    );
    for (const message of messages) appendChatMessage(thread, message);
    if (this.getProp("isAssistantWriting")) setChatWriting(thread, this.getProp("draftText") ?? "");
    this.#shown = messages;
    return thread;
  }

  /** Messages added to the end of `messages` are appended in place, so the live region reads only those. */
  #append(thread, next) {
    const kept = next.slice(0, this.#shown.length);
    if (!isSameList(kept, this.#shown, messageKey)) return false;
    for (const message of next.slice(this.#shown.length)) appendChatMessage(thread, message);
    this.#shown = next;
    return true;
  }

  update(name) {
    if (super.update(name)) return true;
    const thread = this.firstElementChild;
    if (!thread) return false;
    if (name === "messages") return this.#append(thread, this.getProp("messages") ?? []);
    if (name !== "isAssistantWriting" && name !== "draftText") return false;
    setChatWriting(thread, this.getProp("isAssistantWriting") ? (this.getProp("draftText") ?? "") : null);
    return true;
  }
}

define("pz-notification-stack", NotificationStack);
define("pz-chat-thread", ChatThread);
