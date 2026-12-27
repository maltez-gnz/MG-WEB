import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CreateInquiryDto {
  name: string;
  email: string;
  message: string;
  phone?: string;
  subject?: string;
}

export interface Inquiry {
  id: number;
  name: string;
  email: string;
  message: string;
  phone: string | null;
  subject: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class InquiriesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/inquiries`;

  create(dto: CreateInquiryDto): Observable<Inquiry> {
    return this.http.post<Inquiry>(this.apiUrl, dto);
  }
}