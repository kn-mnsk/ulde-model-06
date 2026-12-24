// src/ulde/errorhandling/page-error/error.ts

import { Component } from '@angular/core';

@Component({
  selector: 'app-error',
  imports: [],
  templateUrl: './error.html',
  styleUrl: './error.scss'
})
export class Error {

  title = history.state.title ?? `Error`;

  message = history.state.message ?? `Unknown Message`;

  error = history.state.error ?? `Unknown Error`;

  url = history.state.url ?? 'unknown';

}
