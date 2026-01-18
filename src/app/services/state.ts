import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ChatMessage } from '../components/chat/chat.model';

@Injectable({ providedIn: 'root' })
export class StateService {
  messages$ = new BehaviorSubject<ChatMessage[]>([]);
  zones$ = new BehaviorSubject<any[]>([]);
}
