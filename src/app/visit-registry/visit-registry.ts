import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface Visit {
    id?: number;
    full_name: string;
    institution_type: string;
    institution_name: string;
    dni: string;
    email: string;
    phone: string;
    visit_objective: string;
    observations: string;
    signed: boolean;
    created_at?: string;
}

@Component({
    selector: 'app-visit-registry',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './visit-registry.html',
    styleUrl: './visit-registry.css'
})
export class VisitRegistryComponent implements OnInit {
    visits: Visit[] = [];
    totalVisits = 0;
    isLoading = true;
    error = '';
    showForm = false;
    isSubmitting = false;
    submitSuccess = false;
    submitError = '';
    searchTerm = '';

    // Admin state
    isAdmin = false;
    showLogin = false;
    adminPassword = '';

    formData: Visit = this.getEmptyForm();

    private apiUrl = 'http://localhost:3000/api/visits';

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute
    ) { }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            if (params['login'] === 'true') {
                this.showLogin = true;
                this.showForm = false;
            }
        });
        this.loadVisits();
    }

    getEmptyForm(): Visit {
        return {
            full_name: '', institution_type: '', institution_name: '',
            dni: '', email: '', phone: '',
            visit_objective: '', observations: '', signed: false
        };
    }

    loadVisits() {
        this.isLoading = true;
        const params: any = { limit: 200, offset: 0 };
        if (this.searchTerm) params.search = this.searchTerm;

        this.http.get<{ visits: Visit[], total: number }>(this.apiUrl, { params }).subscribe({
            next: (res) => {
                this.visits = res.visits;
                this.totalVisits = res.total;
                this.isLoading = false;
            },
            error: () => {
                this.error = 'Error al cargar el registro de visitas';
                this.isLoading = false;
            }
        });
    }

    onSubmit() {
        if (this.isSubmitting) return;
        this.isSubmitting = true;
        this.submitError = '';
        this.submitSuccess = false;

        this.http.post<{ visit: Visit }>(this.apiUrl, this.formData).subscribe({
            next: () => {
                this.isSubmitting = false;
                this.submitSuccess = true;
                this.formData = this.getEmptyForm();
                this.showForm = false;
                this.loadVisits();
                setTimeout(() => this.submitSuccess = false, 4000);
            },
            error: (err) => {
                this.isSubmitting = false;
                this.submitError = err.error?.error || 'Error al registrar la visita';
            }
        });
    }

    exportCSV() {
        window.open(this.apiUrl + '/export', '_blank');
    }

    onSearch() {
        this.loadVisits();
    }

    formatDate(dateStr: string): string {
        return new Date(dateStr).toLocaleDateString('es-AR', {
            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    }

    loginAdmin() {
        if (this.adminPassword === 'admin123') {
            this.isAdmin = true;
            this.showLogin = false;
            this.adminPassword = '';
            this.loadVisits();
        } else {
            alert('Contraseña incorrecta');
        }
    }

    getTypeLabel(type: string): string {
        const labels: Record<string, string> = {
            'gubernamental': 'Gubernamental',
            'camaras': 'Cámaras y Cons.',
            'privado': 'Privado',
            'educacion': 'Educación',
            'sindicato': 'Sindicato',
            'instituciones': 'Instituciones',
            'empresa': 'Privado',
            'colegio': 'Educación'
        };
        return labels[type] || 'Otro';
    }

    getTypeIcon(type: string): string {
        const icons: Record<string, string> = {
            'gubernamental': 'bi-bank',
            'camaras': 'bi-diagram-3',
            'privado': 'bi-building',
            'educacion': 'bi-mortarboard',
            'sindicato': 'bi-people',
            'instituciones': 'bi-globe',
            'empresa': 'bi-building',
            'colegio': 'bi-mortarboard'
        };
        return icons[type] || 'bi-bookmark';
    }
}
