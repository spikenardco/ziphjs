/**
 * Public types for the Ziph API,
 *
 * Wire fields keep the API's snake_case names.
 */

export type ChannelType = "whatsapp" | "sms";

export type MessageStatus =
	| "processing"
	| "accepted"
	| "delivered"
	| "read"
	| "failed"
	| "unknown";

/** Reply action. Required values must be nonblank and contain no control characters. */
export interface ReplyAction {
	/** Defaults to reply when omitted. */
	type?: "reply";
	/** Caller-supplied, case-sensitive, unique per message, 1–128 UTF-8 bytes. */
	id: string;
	/** 1–25 characters. */
	label: string;
	url?: never;
	code?: never;
	phone_number?: never;
}

export interface UrlAction {
	type: "url";
	/** Nonblank, 1–25 characters, without control characters. */
	label: string;
	/** Absolute http(s) URL. */
	url: string;
	id?: never;
	code?: never;
	phone_number?: never;
}

export interface CopyAction {
	type: "copy";
	/** Nonblank, 1–25 characters, without control characters. */
	label: string;
	/** Nonblank text without control characters. */
	code: string;
	id?: never;
	url?: never;
	phone_number?: never;
}

export interface CallAction {
	type: "call";
	/** Nonblank, 1–25 characters, without control characters. */
	label: string;
	/** International +digits format, up to 15 digits, e.g. +23276123456. */
	phone_number: string;
	id?: never;
	url?: never;
	code?: never;
}

export type MessageAction = ReplyAction | UrlAction | CopyAction | CallAction;

/** 1–3 actions, WhatsApp text or image only. Omit when unused; never null or empty. */
export type MessageActions =
	| [MessageAction]
	| [MessageAction, MessageAction]
	| [MessageAction, MessageAction, MessageAction];

/** WhatsApp JPEG or PNG, up to 5 MiB decoded. A non-empty URL takes precedence over Base64. */
export type MessageImage = {
	/** Up to 4096 bytes. Use this instead of text when sending an image. */
	caption?: string;
} & ({ url: string; base64?: string } | { url?: string; base64: string });

/** One PDF up to 10 MiB from a direct public HTTP(S) URL. Base64 is not accepted. */
export interface MessageDocument {
	/** Public source URL without credentials; redirects are not followed. */
	url: string;
	/** Optional display filename. Defaults to document.pdf when omitted. */
	filename?: string;
	/** Optional caption, up to 4096 UTF-8 bytes. */
	caption?: string;
}

/** One MP3 or Ogg/Opus file up to 10 MiB from a direct public HTTP(S) URL. */
export interface MessageAudio {
	/** Public source URL without credentials; redirects are not followed. */
	url: string;
	/** Send as a voice note. Voice notes require Ogg/Opus; audio is not converted. */
	voice_note?: boolean;
}

/** Menu values must be nonblank and contain no control characters. */
export interface MenuOption {
	/** Caller-supplied, case-sensitive, unique across the menu, 1–128 UTF-8 bytes. */
	id: string;
	/** 1–24 characters. */
	label: string;
	/** Up to 72 characters. */
	description?: string;
}

export interface MenuGroup {
	/** Nonblank, 1–24 characters, without control characters. */
	label: string;
	options: [MenuOption, ...MenuOption[]];
}

/**
 * Single-select WhatsApp text menu. Exactly one of options or groups; 1–10 options
 * total across all groups. Flat options have no generated heading. Omit when unused.
 */
export type MessageMenu =
	| {
			/** Nonblank opener, 1–20 characters, without control characters. */
			label: string;
			options: [MenuOption, ...MenuOption[]];
			groups?: never;
	  }
	| {
			/** Nonblank opener, 1–20 characters, without control characters. */
			label: string;
			groups: [MenuGroup, ...MenuGroup[]];
			options?: never;
	  };

/** SMS is text only. */
export interface SmsMessage {
	channel_type: "sms";
	/** Recipient in international format, e.g. +23276123456. */
	to: string;
	channel_id?: never;
	/** 1–4096 bytes. */
	text: string;
	actions?: never;
	image?: never;
	document?: never;
	audio?: never;
	menu?: never;
}

export interface WhatsAppTextMessage {
	channel_type: "whatsapp";
	/** Recipient in international format, e.g. +23276123456. */
	to: string;
	/** Uses the default channel when omitted or null. */
	channel_id?: string | null;
	/** 1–4096 UTF-8 bytes. Must include non-whitespace text when adding actions. */
	text: string;
	actions?: MessageActions;
	image?: never;
	document?: never;
	audio?: never;
	menu?: never;
}

export interface WhatsAppImageMessage {
	channel_type: "whatsapp";
	/** Recipient in international format, e.g. +23276123456. */
	to: string;
	/** Uses the default channel when omitted or null. */
	channel_id?: string | null;
	/** Omit, or pass an empty string, and use image.caption instead. */
	text?: "";
	actions?: MessageActions;
	image: MessageImage;
	document?: never;
	audio?: never;
	menu?: never;
}

export interface WhatsAppDocumentMessage {
	channel_type: "whatsapp";
	/** Recipient in international format, e.g. +23276123456. */
	to: string;
	/** Uses the default channel when omitted or null. */
	channel_id?: string | null;
	text?: never;
	actions?: never;
	image?: never;
	document: MessageDocument;
	audio?: never;
	menu?: never;
}

export interface WhatsAppAudioMessage {
	channel_type: "whatsapp";
	/** Recipient in international format, e.g. +23276123456. */
	to: string;
	/** Uses the default channel when omitted or null. */
	channel_id?: string | null;
	text?: never;
	actions?: never;
	image?: never;
	document?: never;
	audio: MessageAudio;
	menu?: never;
}

export interface WhatsAppMenuMessage {
	channel_type: "whatsapp";
	/** Recipient in international format, e.g. +23276123456. */
	to: string;
	/** Uses the default channel when omitted or null. */
	channel_id?: string | null;
	/** Non-whitespace text, 1–4096 UTF-8 bytes. */
	text: string;
	actions?: never;
	image?: never;
	document?: never;
	audio?: never;
	menu: MessageMenu;
}

export type SendMessageRequest =
	| SmsMessage
	| WhatsAppTextMessage
	| WhatsAppImageMessage
	| WhatsAppDocumentMessage
	| WhatsAppAudioMessage
	| WhatsAppMenuMessage;

export type ZiphOptions = {
	/** Server-side API key. Never expose it in browser code. */
	apiKey: string;
	/** API root without /v1. Defaults to https://api.ziph.dev. */
	baseUrl?: string;
};

/** The key must be a nonblank string. Reuse it with the unchanged request when retrying. */
export type SendMessageInput = SendMessageRequest & { idempotencyKey: string };

export type SendTextInput = (SmsMessage | WhatsAppTextMessage) & {
	idempotencyKey: string;
};

export type SendImageInput = Omit<WhatsAppImageMessage, "channel_type"> & {
	idempotencyKey: string;
};

export type SendDocumentInput = Omit<
	WhatsAppDocumentMessage,
	"channel_type"
> & {
	idempotencyKey: string;
};

export type SendAudioInput = Omit<WhatsAppAudioMessage, "channel_type"> & {
	idempotencyKey: string;
};

export type SendMenuInput = Omit<WhatsAppMenuMessage, "channel_type"> & {
	idempotencyKey: string;
};

/** Selection returned when a recipient answers a reply action or menu. */
export interface Selection {
	/** Reply actions use buttons, not actions. */
	source: "buttons" | "menu";
	id: string;
	label: string;
	quoted_provider_message_id?: string;
}

export type IncomingMediaType = "image" | "audio" | "video" | "document";

export type IncomingMediaError =
	| "size_limit"
	| "storage_full"
	| "download_failed"
	| "queue_full";

/**
 * Temporary inbound attachment. Successful files have id and expires_at;
 * failures have error and no downloadable ID or expiry.
 */
export type IncomingMedia =
	| {
			/** Use GET /v1/media/{id} with your workspace API key before expires_at. */
			id: string;
			type: IncomingMediaType;
			/** Provider-declared MIME type. Omitted when unknown. */
			mime_type?: string;
			/** Saved bytes on success. */
			size: number;
			/** Original sender filename when available. */
			filename?: string;
			/** Image, video, or document caption when supplied. */
			caption?: string;
			/** Present for audio marked as a voice note. */
			voice_note?: true;
			expires_at: string;
			error?: never;
	  }
	| {
			id?: never;
			type: IncomingMediaType;
			/** Provider-declared MIME type. Omitted when unknown. */
			mime_type?: string;
			/** Provider-declared bytes; the file could not be saved. */
			size: number;
			/** Original sender filename when available. */
			filename?: string;
			/** Image, video, or document caption when supplied. */
			caption?: string;
			/** Present for audio marked as a voice note. */
			voice_note?: true;
			expires_at?: never;
			error: IncomingMediaError;
	  };

export interface ReceivedMessage {
	provider_message_id: string;
	/** Original provider address. An @lid address is not a phone number. */
	sender: string;
	/** Unverified display name. Omitted when unavailable. */
	sender_name?: string;
	/** International +digits phone number. Omitted when unknown. */
	sender_phone?: string;
	/** Opaque @lid address without a device suffix. Omitted when unavailable. */
	sender_lid?: string;
	conversation: string;
	/** Incoming text, or the selected action/menu label. Empty for media. */
	text: string;
	selection?: Selection;
	/** Temporary inbound attachment, including download failures. */
	media?: IncomingMedia;
}

export interface MessageReceivedEvent {
	version: 1;
	id: string;
	event: "message.received";
	channel_id: string;
	timestamp: string;
	message: ReceivedMessage;
}

export interface Message {
	id: string;
	channel_id: string | null;
	channel_type: ChannelType;
	recipient_masked: string;
	status: MessageStatus;
	provider_message_id: string | null;
	failure_code: string | null;
	created_at: string;
	updated_at: string;
}

export interface Meta {
	request_id?: string;
	timestamp: string;
}

export interface ResponseEnvelope<T> {
	data: T;
	meta: Meta;
}

export type MessageEnvelope = ResponseEnvelope<Message>;

export type ErrorCode =
	| "AUTH_REQUIRED"
	| "FORBIDDEN"
	| "RATE_LIMITED"
	| "MESSAGE_QUOTA_EXCEEDED"
	| "PLAN_EXPIRED"
	| "NUMBER_LIMIT_EXCEEDED"
	| "BILLING_CONFLICT"
	| "VALIDATION_ERROR"
	| "NOT_FOUND"
	| "METHOD_NOT_ALLOWED"
	| "CONFLICT"
	| "CHANNEL_DISCONNECTED"
	| "PROVIDER_UNAVAILABLE"
	| "PROVIDER_TIMEOUT"
	| "PROVIDER_REJECTED"
	| "SEND_OUTCOME_UNKNOWN"
	| "IDEMPOTENCY_CONFLICT"
	| "CHANNEL_TYPE_UNAVAILABLE"
	| "CHANNEL_TYPE_MISMATCH"
	| "MESSAGE_TYPE_UNAVAILABLE"
	| "CONNECTION_METHOD_UNSUPPORTED"
	| "INTERNAL_SERVER_ERROR"
	| "SERVICE_UNAVAILABLE";

export interface ApiError {
	code: ErrorCode;
	message: string;
}

export interface ErrorEnvelope {
	data: null;
	error: ApiError;
	meta: Meta;
}
