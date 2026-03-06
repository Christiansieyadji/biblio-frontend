import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../../core/services/user.service';
import { UserResponse } from '../../shared/models/models';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <h1>Gestion des Membres</h1>
      <p class="subtitle">{{ users.length }} membre(s) inscrit(s)</p>
      <div class="table-card">
        <table>
          <thead>
            <tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Inscription</th><th>Actions</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of users">
              <td><div class="user-cell"><span class="avatar">{{ user.nom[0].toUpperCase() }}</span>{{ user.nom }}</div></td>
              <td>{{ user.email }}</td>
              <td><span class="role-badge" [class.admin]="user.role === 'ADMIN'">{{ user.role }}</span></td>
              <td>{{ user.dateInscription | date:'dd/MM/yyyy' }}</td>
              <td>
                <button class="btn-delete" (click)="deleteUser(user)" *ngIf="user.role !== 'ADMIN'">Supprimer</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page-container { max-width: 1000px; margin: 0 auto; padding: 2rem; }
    h1 { font-family: 'Playfair Display', serif; font-size: 2rem; color: var(--text); margin: 0 0 0.25rem; }
    .subtitle { color: var(--text-muted); margin: 0 0 2rem; font-size: 0.9rem; }
    .table-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    thead { background: var(--bg); }
    th { padding: 1rem 1.25rem; text-align: left; font-size: 0.78rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); border-bottom: 1px solid var(--border); }
    td { padding: 1rem 1.25rem; border-bottom: 1px solid var(--border); color: var(--text); font-size: 0.9rem; }
    tr:last-child td { border-bottom: none; }
    .user-cell { display: flex; align-items: center; gap: 0.75rem; }
    .avatar { width: 32px; height: 32px; background: var(--accent); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 0.8rem; font-weight: 700; flex-shrink: 0; }
    .role-badge { font-size: 0.73rem; font-weight: 700; padding: 0.25rem 0.6rem; border-radius: 20px; background: var(--text-muted); color: white; text-transform: uppercase; }
    .role-badge.admin { background: var(--accent); }
    .btn-delete { padding: 0.3rem 0.75rem; background: transparent; border: 1.5px solid #e74c3c; color: #e74c3c; border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: 600; transition: all 0.2s; }
    .btn-delete:hover { background: #e74c3c; color: white; }
  `]
})
export class AdminUsersComponent implements OnInit {
  users: UserResponse[] = [];
  constructor(private userService: UserService) {}
  ngOnInit() { this.userService.getAll().subscribe(u => this.users = u); }
  deleteUser(user: UserResponse) {
    if (!confirm("Supprimer " + user.nom + " ?")) return;
    this.userService.delete(user.id).subscribe(() => this.users = this.users.filter(u => u.id !== user.id));
  }
}
