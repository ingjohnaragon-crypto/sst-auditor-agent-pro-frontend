import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { ServicioModal } from '@app/shared';

import { ServicioAutenticacion } from '../../../../nucleo/auth/servicio-autenticacion';
import type { FuncionalidadAcceso, PerfilAcceso, UsuarioAcceso } from '../../modelos';
import { ServicioAccesos } from '../../servicios/servicio-accesos';
import { PaginaAccesosComponent } from './pagina-accesos.component';

describe('PaginaAccesosComponent', () => {
  let fixture: ComponentFixture<PaginaAccesosComponent>;
  const usuario: UsuarioAcceso = {
    id: 'u1',
    nombre_completo: 'Ana',
    correo: 'ana@empresa.com',
    activo: true,
    perfiles: [{ id: 'p1', codigo: 'CONSULTA', nombre: 'Consulta' }],
    fecha_creacion: '2026-01-01',
  };
  const perfil: PerfilAcceso = {
    id: 'p1',
    codigo: 'CONSULTA',
    nombre: 'Consulta',
    descripcion: null,
    es_sistema: false,
    permisos: ['inicio.ver'],
    total_usuarios: 1,
  };
  const funcionalidades: FuncionalidadAcceso[] = [
    {
      codigo: 'inicio',
      nombre: 'Inicio',
      permisos: [{ codigo: 'inicio.ver', accion: 'ver', reservado: false }],
    },
  ];

  const accesosApi = {
    listarUsuarios: jest.fn(),
    listarPerfiles: jest.fn(),
    listarFuncionalidades: jest.fn(),
    crearUsuario: jest.fn(),
    actualizarUsuario: jest.fn(),
    reemplazarPerfilesUsuario: jest.fn(),
    crearPerfil: jest.fn(),
    actualizarPerfil: jest.fn(),
    reemplazarPermisosPerfil: jest.fn(),
    borrarPerfil: jest.fn(),
  };
  const modalApi = { abrir: jest.fn() };
  const autenticacionApi = {
    usuarioActual: () => ({ id: 'u1', perfiles: [{ id: 'p1' }] }),
    obtenerYo: jest.fn(() => of({})),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    accesosApi.listarUsuarios.mockReturnValue(of([usuario]));
    accesosApi.listarPerfiles.mockReturnValue(of([perfil]));
    accesosApi.listarFuncionalidades.mockReturnValue(of(funcionalidades));
    accesosApi.crearUsuario.mockReturnValue(of(usuario));
    accesosApi.actualizarUsuario.mockReturnValue(of(usuario));
    accesosApi.reemplazarPerfilesUsuario.mockReturnValue(of(usuario));
    accesosApi.crearPerfil.mockReturnValue(of(perfil));
    accesosApi.actualizarPerfil.mockReturnValue(of(perfil));
    accesosApi.reemplazarPermisosPerfil.mockReturnValue(of(perfil));
    accesosApi.borrarPerfil.mockReturnValue(of(undefined));

    await TestBed.configureTestingModule({
      imports: [PaginaAccesosComponent],
      providers: [
        { provide: ServicioAccesos, useValue: accesosApi },
        { provide: ServicioModal, useValue: modalApi },
        { provide: ServicioAutenticacion, useValue: autenticacionApi },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(PaginaAccesosComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should listar usuarios al cargar', () => {
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Ana');
  });

  it('should crear un usuario desde el dialogo', async () => {
    modalApi.abrir.mockReturnValue({
      closed: of({
        nombre_completo: 'Luis',
        correo: 'luis@empresa.com',
        contrasena: 'Password1!',
        perfil_ids: ['p1'],
        activo: true,
      }),
    });
    await fixture.componentInstance.abrirCrearUsuario();
    expect(accesosApi.crearUsuario).toHaveBeenCalledWith(
      expect.objectContaining({ correo: 'luis@empresa.com', perfil_ids: ['p1'] })
    );
  });

  it('should crear un perfil y guardar permisos', async () => {
    modalApi.abrir.mockReturnValue({
      closed: of({ nombre: 'Auditores', descripcion: '' }),
    });
    await fixture.componentInstance.abrirCrearPerfil();
    expect(accesosApi.crearPerfil).toHaveBeenCalled();

    await fixture.componentInstance.guardarPermisos(['inicio.ver']);
    expect(accesosApi.reemplazarPermisosPerfil).toHaveBeenCalledWith('p1', {
      permisos: ['inicio.ver'],
    });
    expect(autenticacionApi.obtenerYo).toHaveBeenCalled();
  });

  it('should editar usuario y recargar la sesion', async () => {
    modalApi.abrir.mockReturnValue({
      closed: of({
        nombre_completo: 'Ana Editada',
        correo: 'ana@empresa.com',
        contrasena: 'Password1!',
        perfil_ids: ['p1'],
        activo: true,
      }),
    });
    await fixture.componentInstance.abrirEditarUsuario(usuario);
    expect(accesosApi.actualizarUsuario).toHaveBeenCalled();
    expect(accesosApi.reemplazarPerfilesUsuario).toHaveBeenCalled();
    expect(autenticacionApi.obtenerYo).toHaveBeenCalled();
  });

  it('should no crear usuario si el dialogo se cancela', async () => {
    modalApi.abrir.mockReturnValue({ closed: of(undefined) });
    await fixture.componentInstance.abrirCrearUsuario();
    expect(accesosApi.crearUsuario).not.toHaveBeenCalled();
  });

  it('should eliminar un perfil tras confirmar', async () => {
    modalApi.abrir.mockReturnValue({ closed: of(true) });
    await fixture.componentInstance.eliminarPerfil(perfil);
    expect(accesosApi.borrarPerfil).toHaveBeenCalledWith('p1');
  });

  it('should activar un usuario inactivo sin confirmar', async () => {
    await fixture.componentInstance.cambiarEstadoUsuario({ ...usuario, activo: false });
    expect(accesosApi.actualizarUsuario).toHaveBeenCalledWith('u1', { activo: true });
  });

  it('should mostrar error si falla la carga', async () => {
    accesosApi.listarUsuarios.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 500, error: {} }))
    );
    await fixture.componentInstance.cargar();
    expect(fixture.componentInstance.mensajeError).toBeTruthy();
  });

  it('should cambiar de pestana y actualizar permisos en edicion', () => {
    fixture.componentInstance.cambiarPestana('matriz');
    fixture.componentInstance.actualizarPermisos(['inicio.ver', 'inicio.descargar']);
    expect(fixture.componentInstance.pestana).toBe('matriz');
    expect(fixture.componentInstance.permisosEdicion).toEqual(['inicio.ver', 'inicio.descargar']);
  });

  it('should abrir la matriz del perfil elegido', () => {
    fixture.componentInstance.abrirMatrizPerfil(perfil);
    expect(fixture.componentInstance.pestana).toBe('matriz');
    expect(fixture.componentInstance.perfilSeleccionado).toEqual(perfil);
    expect(fixture.componentInstance.permisosEdicion).toEqual(['inicio.ver']);
  });

  it('should no desactivar si se cancela la confirmacion', async () => {
    modalApi.abrir.mockReturnValue({ closed: of(false) });
    await fixture.componentInstance.cambiarEstadoUsuario(usuario);
    expect(accesosApi.actualizarUsuario).not.toHaveBeenCalled();
  });

  it('should editar un perfil y no editar el de sistema', async () => {
    modalApi.abrir.mockReturnValue({ closed: of({ nombre: 'Consulta 2', descripcion: 'Nueva' }) });
    await fixture.componentInstance.abrirEditarPerfil(perfil);
    expect(accesosApi.actualizarPerfil).toHaveBeenCalled();

    await fixture.componentInstance.abrirEditarPerfil({ ...perfil, es_sistema: true });
    expect(accesosApi.actualizarPerfil).toHaveBeenCalledTimes(1);
  });

  it('should no eliminar un perfil de sistema ni si se cancela', async () => {
    await fixture.componentInstance.eliminarPerfil({ ...perfil, es_sistema: true });
    expect(modalApi.abrir).not.toHaveBeenCalled();

    modalApi.abrir.mockReturnValue({ closed: of(false) });
    await fixture.componentInstance.eliminarPerfil(perfil);
    expect(accesosApi.borrarPerfil).not.toHaveBeenCalled();
  });

  it('should no guardar permisos de un perfil de sistema', async () => {
    fixture.componentInstance.seleccionarPerfil({ ...perfil, es_sistema: true });
    await fixture.componentInstance.guardarPermisos(['inicio.ver']);
    expect(accesosApi.reemplazarPermisosPerfil).not.toHaveBeenCalled();
  });

  it('should editar usuario sin cambiar la contrasena', async () => {
    modalApi.abrir.mockReturnValue({
      closed: of({
        nombre_completo: 'Ana',
        correo: 'ana@empresa.com',
        contrasena: '',
        perfil_ids: ['p1'],
        activo: true,
      }),
    });
    await fixture.componentInstance.abrirEditarUsuario({ ...usuario, id: 'otro' });
    expect(accesosApi.actualizarUsuario).toHaveBeenCalledWith(
      'otro',
      expect.not.objectContaining({ contrasena: expect.anything() })
    );
  });

  it('should mostrar el mensaje 409 del ultimo superadministrador', async () => {
    accesosApi.actualizarUsuario.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 409,
            error: {
              codigo: 'ULTIMO_SUPERADMIN',
              mensaje: 'Debe quedar al menos un superadministrador activo',
            },
          })
      )
    );
    modalApi.abrir.mockReturnValue({ closed: of(true) });
    await fixture.componentInstance.cambiarEstadoUsuario(usuario);
    fixture.detectChanges();
    expect(fixture.componentInstance.mensajeError).toContain(
      'Debe quedar al menos un superadministrador activo'
    );
  });
});
