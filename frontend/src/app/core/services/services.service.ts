import {Injectable, inject} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Service{
    id: number;
    title: string;
    description: string | null;
    createdAt: string;
    updatedAt: string;
}

@Injectable({
    providedIn: 'root',
})

export class ServicesService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/services`;

    findAll(): Observable <Service[]>{
        return this.http.get<Service[]>(this.apiUrl);
    }

    findOne(id:number): Observable<Service>{
        return this.http.get<Service>(`${this.apiUrl}/${id}`);
    }

}