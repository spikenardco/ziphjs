// biome-ignore-all lint/correctness/noUnusedPrivateClassMembers: The declaration preserves the runtime class's private-field identity.
import type {
	ApiError,
	ErrorCode,
	MessageEnvelope,
	Meta,
	SendAudioInput,
	SendDocumentInput,
	SendImageInput,
	SendMenuInput,
	SendMessageInput,
	SendTextInput,
	ZiphOptions,
} from "./models.js";

export type * from "./models.js";

/**
 * Authenticates raw webhook bytes with the endpoint signing secret, not the API
 * key. Returns false for invalid inputs, headers, signatures, or timestamps
 * outside five minutes of the current time. Does not parse or validate payloads
 * or deduplicate events. Verify before decoding; keep your clock synchronized.
 */
export declare function verifyWebhook(
	body: Uint8Array,
	headers: Headers | Record<string, string | string[] | undefined>,
	signingSecret: string,
): boolean;

/** An unsuccessful HTTP response from Ziph. Network errors are not wrapped. */
export declare class ZiphError extends Error {
	status: number;
	code: ErrorCode;
	meta: Meta | null;
	constructor(status: number, error: ApiError, meta?: Meta | null);
}

/** Server-side client for sending WhatsApp and SMS messages. */
export declare class ZiphClient {
	#private;
	constructor(options: ZiphOptions);
	/** Sends a WhatsApp or SMS text message. text is required. */
	sendText(input: SendTextInput): Promise<MessageEnvelope>;
	/** Sends a WhatsApp image. Use image.caption for accompanying text. */
	sendImage(input: SendImageInput): Promise<MessageEnvelope>;
	/** Sends a WhatsApp PDF document. document.url must be a direct public HTTP(S) URL. */
	sendDocument(input: SendDocumentInput): Promise<MessageEnvelope>;
	/** Sends WhatsApp audio. Voice notes require Ogg/Opus; audio is not converted. */
	sendAudio(input: SendAudioInput): Promise<MessageEnvelope>;
	/** Sends a WhatsApp menu. Both text and menu are required. */
	sendMenu(input: SendMenuInput): Promise<MessageEnvelope>;
	/**
	 * Sends once, without automatic retries. Reuse the same key and unchanged
	 * request if retrying after a network error or an uncertain outcome.
	 * Acceptance does not confirm delivery. idempotencyKey is sent only as a header.
	 */
	sendMessage(input: SendMessageInput): Promise<MessageEnvelope>;
}
