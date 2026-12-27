import { Component, OnInit, inject, signal } from "@angular/core";
import { ServicesService, Service } from "../../core/services/services.service";
import { sign } from "crypto";

@Component({
    selector: 'app-services',
    standalone: true,
    templateUrl: './services.html',
    styleUrl: './services.css',
})

export class ServicesPage implements OnInit{
    private readonly servicesService = inject(ServicesService);

    readonly services = signal <Service[]>([]);
    readonly loading = signal(true);
    readonly error = signal <string | null>(null);

    ngOnInit(): void {
        this.servicesService.findAll().subscribe({
            next: (data) =>{
                this.services.set(data);
                this.loading.set(false);
            },
            error: () =>{
                this.error.set('No se pudieron cargar los servicios');
                this.loading.set(false);
            },
        });
    }
}