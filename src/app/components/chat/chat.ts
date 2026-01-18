import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { Subscription } from 'rxjs';

import { StateService } from '../../services/state';
import { ChatApiService } from '../../services/chat-api.service';
import { ChatMessage } from './chat.model';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
  styleUrls: ['./chat.scss'],
})
export class ChatComponent {
  input = '';
  sending = false;

  readonly quickActions: string[] = [
    'Find a 2-bedroom apartment',
    'Show houses for rent',
    'Suggest properties near the beach',
  ];

  @ViewChild('scrollArea') private scrollArea?: ElementRef<HTMLElement>;

  private inFlight?: Subscription;
  private inFlightThinkingId?: string;

  constructor(
    public state: StateService,
    private chatApi: ChatApiService
  ) {}

  send() {
    const trimmed = this.input.trim();
    if (!trimmed || this.sending) return;

    const userText = trimmed;
    this.input = '';

    const userMsg: ChatMessage = {
      id: this.uid(),
      role: 'user',
      text: userText,
      status: 'sent',
      createdAt: Date.now(),
    };

    const thinkingId = this.uid();
    this.inFlightThinkingId = thinkingId;

    const thinkingMsg: ChatMessage = {
      id: thinkingId,
      role: 'agent',
      text: '',
      status: 'thinking',
      createdAt: Date.now(),
    };

    this.state.messages$.next([...this.state.messages$.value, userMsg, thinkingMsg]);
    this.scrollToBottomSoon(true);

    this.sending = true;

    // Keep the subscription so we can cancel it.
    this.inFlight = this.chatApi
      .sendMessage({ message: userText })
      .pipe(
        finalize(() => {
          this.sending = false;
          this.inFlight = undefined;
          this.inFlightThinkingId = undefined;
        })
      )
      .subscribe({
        next: (res) => {
          this.replaceThinkingWithReply(thinkingId, res.reply ?? '');
          this.scrollToBottomSoon(true);
        },
        error: () => {
          // If the user cancelled, we typically handle that in cancel().
          // This is the “real” error path.
          this.replaceThinkingWithError(
            thinkingId,
            'Sorry — something went wrong while generating the response. Please try again.'
          );
          this.scrollToBottomSoon(true);
        },
      });
  }

  cancel() {
    if (!this.sending) return;

    // Unsubscribing cancels the underlying HttpClient request.
    this.inFlight?.unsubscribe();

    // Replace the thinking bubble with a cancelled state.
    const thinkingId = this.inFlightThinkingId;
    if (thinkingId) {
      this.replaceThinkingWithError(thinkingId, 'Cancelled.');
      this.scrollToBottomSoon(false);
    }

    // finalize() will also run and reset flags.
  }

  sendQuick(text: string) {
    if (this.sending) return;
    this.input = text;
    this.send();
  }

  trackById(_: number, m: ChatMessage) {
    return m.id;
  }

  isUser(m: ChatMessage) {
    return m.role === 'user';
  }

  isAgent(m: ChatMessage) {
    return m.role === 'agent';
  }

  isThinking(m: ChatMessage) {
    return m.role === 'agent' && m.status === 'thinking';
  }

  private replaceThinkingWithReply(thinkingId: string, reply: string) {
    const next = this.state.messages$.value.map((m): ChatMessage => {
      if (m.id !== thinkingId) return m;
      return { ...m, status: 'sent', text: reply?.trim() ? reply.trim() : '(No response)' };
    });

    this.state.messages$.next(next);
  }

  private replaceThinkingWithError(thinkingId: string, errorText: string) {
    const next = this.state.messages$.value.map((m): ChatMessage => {
      if (m.id !== thinkingId) return m;
      return { ...m, status: 'error', text: errorText };
    });

    this.state.messages$.next(next);
  }

  /**
   * Autoscroll behavior:
   * - If force = true, always scroll to bottom.
   * - Otherwise, only scroll if user is already near bottom.
   */
  private scrollToBottomSoon(force: boolean) {
    queueMicrotask(() => {
      const el = this.scrollArea?.nativeElement;
      if (!el) return;

      const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
      const nearBottom = distanceFromBottom < 80;

      if (force || nearBottom) {
        el.scrollTop = el.scrollHeight;
      }
    });
  }

  private uid() {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}
