export interface MockRequest {
  method: string;
  url: string;
  body: unknown;
  headers: Record<string, string>;
  withCredentials: boolean;
}

export interface QueuedResponse {
  status: number;
  body?: unknown;
  assert?: (request: MockRequest) => void;
}

export class MockXMLHttpRequest {
  static responses: QueuedResponse[] = [];
  static requests: MockRequest[] = [];

  method = "GET";
  url = "";
  headers: Record<string, string> = {};
  withCredentials = false;
  status = 0;
  responseText = "";

  static install() {
    Object.defineProperty(window, "XMLHttpRequest", {
      writable: true,
      configurable: true,
      value: MockXMLHttpRequest,
    });
  }

  static queue(...responses: QueuedResponse[]) {
    this.responses.push(...responses);
  }

  static reset() {
    this.responses = [];
    this.requests = [];
  }

  open(method: string, url: string) {
    this.method = method;
    this.url = url;
  }

  setRequestHeader(name: string, value: string) {
    this.headers[name] = value;
  }

  send(body?: Document | XMLHttpRequestBodyInit | null) {
    const next = MockXMLHttpRequest.responses.shift();
    if (!next) {
      throw new Error(`No mocked XHR response queued for ${this.method} ${this.url}`);
    }

    const parsedBody = typeof body === "string" && body.length > 0 ? JSON.parse(body) : null;
    const request = {
      method: this.method,
      url: this.url,
      body: parsedBody,
      headers: this.headers,
      withCredentials: this.withCredentials,
    } satisfies MockRequest;

    MockXMLHttpRequest.requests.push(request);
    next.assert?.(request);

    this.status = next.status;
    this.responseText = next.body === undefined ? "" : JSON.stringify(next.body);
  }
}
