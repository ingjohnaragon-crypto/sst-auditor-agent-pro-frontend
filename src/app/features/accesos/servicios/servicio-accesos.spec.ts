import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import { ServicioAccesos } from './servicio-accesos';

describe('ServicioAccesos', () => {
  let servicio: ServicioAccesos;
  let http: HttpTestingController;
  const base = `${environment.apiBaseUrl}/accesos`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    servicio = TestBed.inject(ServicioAccesos);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should listar funcionalidades usuarios y perfiles', () => {
    servicio.listarFuncionalidades().subscribe();
    servicio.listarUsuarios().subscribe();
    servicio.listarPerfiles().subscribe();

    http.expectOne(`${base}/funcionalidades`).flush([]);
    http.expectOne(`${base}/usuarios`).flush([]);
    http.expectOne(`${base}/perfiles`).flush([]);
  });

  it('should crear usuario y reemplazar perfiles', () => {
    servicio
      .crearUsuario({
        nombre_completo: 'Ana',
        correo: 'ana@empresa.com',
        contrasena: 'Password1!',
        perfil_ids: ['p1'],
      })
      .subscribe();
    servicio.reemplazarPerfilesUsuario('u1', { perfil_ids: ['p1'] }).subscribe();

    const crear = http.expectOne(`${base}/usuarios`);
    expect(crear.request.method).toBe('POST');
    crear.flush({});
    const perfiles = http.expectOne(`${base}/usuarios/u1/perfiles`);
    expect(perfiles.request.method).toBe('PUT');
    perfiles.flush({});
  });

  it('should actualizar usuario perfil y permisos', () => {
    servicio.actualizarUsuario('u1', { activo: false }).subscribe();
    const actualizarUsuario = http.expectOne(`${base}/usuarios/u1`);
    expect(actualizarUsuario.request.method).toBe('PATCH');
    actualizarUsuario.flush({});

    servicio.crearPerfil({ nombre: 'Nuevo', permisos: [] }).subscribe();
    const crearPerfil = http.expectOne(`${base}/perfiles`);
    expect(crearPerfil.request.method).toBe('POST');
    crearPerfil.flush({});

    servicio.actualizarPerfil('p1', { nombre: 'Editado' }).subscribe();
    const actualizarPerfil = http.expectOne(`${base}/perfiles/p1`);
    expect(actualizarPerfil.request.method).toBe('PATCH');
    actualizarPerfil.flush({});

    servicio.reemplazarPermisosPerfil('p1', { permisos: ['inicio.ver'] }).subscribe();
    const permisos = http.expectOne(`${base}/perfiles/p1/permisos`);
    expect(permisos.request.method).toBe('PUT');
    permisos.flush({});

    servicio.borrarPerfil('p1').subscribe();
    const borrar = http.expectOne(`${base}/perfiles/p1`);
    expect(borrar.request.method).toBe('DELETE');
    borrar.flush(null);
  });
});
