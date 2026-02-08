import { LitElement, html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";

/**
 * LazyMount component
 *
 * - Lazy mounts content when it enters the viewport (plus a margin).
 * - Never unmounts once mounted (preserves state/focus).
 * - Uses a static queue to limit simultaneous mounts (avoids jank on fast scroll).
 * - Renders a lightweight placeholder before mounting.
 */
@customElement("lazy-mount")
export class LazyMount extends LitElement {
  @property({ attribute: false })
  renderContent: () => unknown = () => html``;

  @property({ type: String })
  label = "unknown";

  @property({ type: String })
  minHeight = "150px"; // Default placeholder height

  @state()
  private hasAppeared = false;

  private observer: IntersectionObserver | null = null;

  // -- Static Queue Management --
  private static queue: LazyMount[] = [];
  private static isProcessing = false;

  private static enqueue(instance: LazyMount) {
    this.queue.push(instance);
    this.processQueue();
  }

  private static processQueue() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    const processStep = () => {
      if (this.queue.length === 0) {
        this.isProcessing = false;
        return;
      }

      // Process one item per frame to maintain 60fps
      const instance = this.queue.shift();
      if (instance) {
        instance.performMount();
      }

      // Schedule next batch
      requestAnimationFrame(processStep);
    };

    requestAnimationFrame(processStep);
  }
  // ---------------------------

  connectedCallback() {
    super.connectedCallback();
    // Defer observer setup slightly to avoid layout thrashing on init
    requestAnimationFrame(() => {
      this.setupObserver();
    });
  }

  disconnectedCallback() {
    this.disconnectObserver();
    super.disconnectedCallback();
  }

  private setupObserver() {
    if (this.observer || this.hasAppeared) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          this.disconnectObserver();
          // Instead of mounting immediately, add to queue
          LazyMount.enqueue(this);
        }
      },
      {
        // Prefetch margin: 800px ahead of viewport to avoid "pop-in"
        rootMargin: "800px",
      },
    );
    this.observer.observe(this);
  }

  private disconnectObserver() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }

  private performMount() {
    console.debug(`[LazyMount] Mounting: ${this.label} (queue depth: ${LazyMount.queue.length})`);
    this.hasAppeared = true;
    this.requestUpdate();
  }

  createRenderRoot() {
    return this; // Light DOM for style inheritance
  }

  render() {
    if (!this.hasAppeared) {
      // Skeleton/Placeholder with subtle visual cue
      return html`
        <div style="
          min-height: ${this.minHeight}; 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          background: var(--c-surface-2, rgba(125,125,125,0.05)); 
          border-radius: var(--radius-m, 8px);
          margin-bottom: 1rem;
          transition: opacity 0.3s;
        ">
        </div>
      `;
    }
    return this.renderContent();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lazy-mount": LazyMount;
  }
}
