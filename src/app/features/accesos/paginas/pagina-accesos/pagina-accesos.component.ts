import { NgIf } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { AlertaComponent, BotonComponent, ServicioModal } from '@app/shared';

import { ServicioAutenticacion } from '../../../../nucleo/auth/servicio-autenticacion';
import { mensajeErrorHttp } from '../../../archivos/utilidades/mensaje-error-http';
import { DialogoConfirmacionAccesosComponent } from '../../componentes/dialogo-confirmacion-accesos/dialogo-confirmacion-accesos.component';
import {
  DialogoPerfilAccesosComponent,
  type ResultadoDialogoPerfilAccesos,
} from '../../componentes/dialogo-perfil-accesos/dialogo-perfil-accesos.component';
import {
  DialogoUsuarioAccesosComponent,
  type ResultadoDialogoUsuarioAccesos,
} from '../../componentes/dialogo-usuario-accesos/dialogo-usuario-accesos.component';
import { ListaPerfilesAccesosComponent } from '../../componentes/lista-perfiles-accesos/lista-perfiles-accesos.component';
import { MatrizPermisosAccesosComponent } from '../../componentes/matriz-permisos-accesos/matriz-permisos-accesos.component';
import { TablaUsuariosAccesosComponent } from '../../componentes/tabla-usuarios-accesos/tabla-usuarios-accesos.component';
import type { FuncionalidadAcceso, PerfilAcceso, UsuarioAcceso } from '../../modelos';
import { ServicioAccesos } from '../../servicios/servicio-accesos';

type PestanaAccesos = 'usuarios' | 'perfiles' | 'matriz';

@Component({
  selector: 'app-pagina-accesos',
  standalone: true,
  imports: [
    NgIf,
    AlertaComponent,
    BotonComponent,
    TablaUsuariosAccesosComponent,
    ListaPerfilesAccesosComponent,
    MatrizPermisosAccesosComponent,
  ],
  templateUrl: './pagina-accesos.component.html',
  styleUrls: ['./pagina-accesos.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaAccesosComponent implements OnInit {
  private readonly accesos = inject(ServicioAccesos);
  private readonly autenticacion = inject(ServicioAutenticacion);
  private readonly modal = inject(ServicioModal);
  private readonly cdr = inject(ChangeDetectorRef);

  pestana: PestanaAccesos = 'usuarios';
  usuarios: UsuarioAcceso[] = [];
  perfiles: PerfilAcceso[] = [];
  funcionalidades: FuncionalidadAcceso[] = [];
  perfilSeleccionado: PerfilAcceso | null = null;
  permisosEdicion: string[] = [];
  cargando = false;
  guardandoMatriz = false;
  mensajeError = '';
  mensajeExito = '';

  ngOnInit(): void {
    void this.cargar();
  }

  cambiarPestana(pestana: PestanaAccesos): void {
    this.pestana = pestana;
  }

  async cargar(): Promise<void> {
    this.cargando = true;
    this.mensajeError = '';
    this.cdr.markForCheck();
    try {
      const [usuarios, perfiles, funcionalidades] = await Promise.all([
        firstValueFrom(this.accesos.listarUsuarios()),
        firstValueFrom(this.accesos.listarPerfiles()),
        firstValueFrom(this.accesos.listarFuncionalidades()),
      ]);
      this.usuarios = usuarios;
      this.perfiles = perfiles;
      this.funcionalidades = funcionalidades;
      if (this.perfilSeleccionado) {
        this.seleccionarPerfil(
          perfiles.find((perfil) => perfil.id === this.perfilSeleccionado?.id) ?? perfiles[0] ?? null
        );
      } else if (perfiles.length > 0) {
        this.seleccionarPerfil(perfiles[0]);
      }
    } catch (error) {
      this.mensajeError = mensajeErrorHttp(error);
    } finally {
      this.cargando = false;
      this.cdr.markForCheck();
    }
  }

  seleccionarPerfil(perfil: PerfilAcceso | null): void {
    this.perfilSeleccionado = perfil;
    this.permisosEdicion = perfil ? [...perfil.permisos] : [];
  }

  abrirMatrizPerfil(perfil: PerfilAcceso): void {
    this.seleccionarPerfil(perfil);
    this.pestana = 'matriz';
  }

  actualizarPermisos(permisos: string[]): void {
    this.permisosEdicion = permisos;
  }

  async abrirCrearUsuario(): Promise<void> {
    const resultado = await this.abrirDialogoUsuario('crear');
    if (!resultado) {
      return;
    }
    await this.ejecutar(async () => {
      await firstValueFrom(
        this.accesos.crearUsuario({
          nombre_completo: resultado.nombre_completo,
          correo: resultado.correo,
          contrasena: resultado.contrasena,
          perfil_ids: resultado.perfil_ids,
        })
      );
      this.mensajeExito = 'Usuario creado.';
    });
  }

  async abrirEditarUsuario(usuario: UsuarioAcceso): Promise<void> {
    const resultado = await this.abrirDialogoUsuario('editar', usuario);
    if (!resultado) {
      return;
    }
    await this.ejecutar(async () => {
      const solicitud: {
        nombre_completo: string;
        correo: string;
        activo: boolean;
        contrasena?: string;
      } = {
        nombre_completo: resultado.nombre_completo,
        correo: resultado.correo,
        activo: resultado.activo,
      };
      if (resultado.contrasena) {
        solicitud.contrasena = resultado.contrasena;
      }
      await firstValueFrom(this.accesos.actualizarUsuario(usuario.id, solicitud));
      await firstValueFrom(
        this.accesos.reemplazarPerfilesUsuario(usuario.id, { perfil_ids: resultado.perfil_ids })
      );
      await this.recargarSiAfectaSesion(usuario.id);
      this.mensajeExito = 'Usuario actualizado.';
    });
  }

  async cambiarEstadoUsuario(usuario: UsuarioAcceso): Promise<void> {
    if (usuario.activo) {
      const confirmado = await this.confirmar(
        'Desactivar usuario',
        `Se desactivará a ${usuario.nombre_completo}. No podrá iniciar sesión.`,
        'Desactivar'
      );
      if (!confirmado) {
        return;
      }
    }
    await this.ejecutar(async () => {
      await firstValueFrom(
        this.accesos.actualizarUsuario(usuario.id, { activo: !usuario.activo })
      );
      await this.recargarSiAfectaSesion(usuario.id);
      this.mensajeExito = usuario.activo ? 'Usuario desactivado.' : 'Usuario activado.';
    });
  }

  async abrirCrearPerfil(): Promise<void> {
    const resultado = await this.abrirDialogoPerfil('crear');
    if (!resultado) {
      return;
    }
    await this.ejecutar(async () => {
      const creado = await firstValueFrom(
        this.accesos.crearPerfil({
          nombre: resultado.nombre,
          descripcion: resultado.descripcion || null,
          permisos: [],
        })
      );
      this.perfilSeleccionado = creado;
      this.permisosEdicion = [...creado.permisos];
      this.mensajeExito = 'Perfil creado.';
    });
  }

  async abrirEditarPerfil(perfil: PerfilAcceso): Promise<void> {
    const resultado = await this.abrirDialogoPerfil('editar', perfil);
    if (!resultado || perfil.es_sistema) {
      return;
    }
    await this.ejecutar(async () => {
      await firstValueFrom(
        this.accesos.actualizarPerfil(perfil.id, {
          nombre: resultado.nombre,
          descripcion: resultado.descripcion || null,
        })
      );
      this.mensajeExito = 'Perfil actualizado.';
    });
  }

  async eliminarPerfil(perfil: PerfilAcceso): Promise<void> {
    if (perfil.es_sistema) {
      return;
    }
    const confirmado = await this.confirmar(
      'Eliminar perfil',
      `Se eliminará el perfil ${perfil.nombre}.`,
      'Eliminar'
    );
    if (!confirmado) {
      return;
    }
    await this.ejecutar(async () => {
      await firstValueFrom(this.accesos.borrarPerfil(perfil.id));
      if (this.perfilSeleccionado?.id === perfil.id) {
        this.seleccionarPerfil(null);
      }
      this.mensajeExito = 'Perfil eliminado.';
    });
  }

  async guardarPermisos(permisos: string[]): Promise<void> {
    if (!this.perfilSeleccionado || this.perfilSeleccionado.es_sistema) {
      return;
    }
    this.guardandoMatriz = true;
    this.cdr.markForCheck();
    try {
      const actualizado = await firstValueFrom(
        this.accesos.reemplazarPermisosPerfil(this.perfilSeleccionado.id, { permisos })
      );
      this.perfilSeleccionado = actualizado;
      this.permisosEdicion = [...actualizado.permisos];
      this.mensajeExito = 'Permisos actualizados.';
      this.mensajeError = '';
      await this.recargarSesionSiPerfilAsignado(actualizado.id);
      await this.cargar();
    } catch (error) {
      this.mensajeError = this.mensajeDeAccesos(error);
    } finally {
      this.guardandoMatriz = false;
      this.cdr.markForCheck();
    }
  }

  private async abrirDialogoUsuario(
    modo: 'crear' | 'editar',
    usuario?: UsuarioAcceso
  ): Promise<ResultadoDialogoUsuarioAccesos | undefined> {
    const referencia = this.modal.abrir<
      ResultadoDialogoUsuarioAccesos | undefined,
      { modo: 'crear' | 'editar'; perfiles: PerfilAcceso[]; usuario?: UsuarioAcceso },
      DialogoUsuarioAccesosComponent
    >(DialogoUsuarioAccesosComponent, {
      data: { modo, perfiles: this.perfiles, usuario },
    });
    return firstValueFrom(referencia.closed);
  }

  private async abrirDialogoPerfil(
    modo: 'crear' | 'editar',
    perfil?: PerfilAcceso
  ): Promise<ResultadoDialogoPerfilAccesos | undefined> {
    const referencia = this.modal.abrir<
      ResultadoDialogoPerfilAccesos | undefined,
      { modo: 'crear' | 'editar'; perfil?: PerfilAcceso },
      DialogoPerfilAccesosComponent
    >(DialogoPerfilAccesosComponent, {
      data: { modo, perfil },
    });
    return firstValueFrom(referencia.closed);
  }

  private async confirmar(
    titulo: string,
    mensaje: string,
    etiquetaConfirmar: string
  ): Promise<boolean> {
    const referencia = this.modal.abrir<
      boolean,
      { titulo: string; mensaje: string; etiquetaConfirmar: string },
      DialogoConfirmacionAccesosComponent
    >(DialogoConfirmacionAccesosComponent, {
      data: { titulo, mensaje, etiquetaConfirmar },
    });
    return (await firstValueFrom(referencia.closed)) === true;
  }

  private async ejecutar(accion: () => Promise<void>): Promise<void> {
    this.mensajeError = '';
    this.mensajeExito = '';
    try {
      await accion();
      await this.cargar();
    } catch (error) {
      this.mensajeError = this.mensajeDeAccesos(error);
      this.cdr.markForCheck();
    }
  }

  private async recargarSiAfectaSesion(usuarioId: string): Promise<void> {
    if (this.autenticacion.usuarioActual()?.id === usuarioId) {
      await firstValueFrom(this.autenticacion.obtenerYo());
    }
  }

  private async recargarSesionSiPerfilAsignado(perfilId: string): Promise<void> {
    const sesion = this.autenticacion.usuarioActual();
    if (sesion?.perfiles.some((perfil) => perfil.id === perfilId)) {
      await firstValueFrom(this.autenticacion.obtenerYo());
    }
  }

  private mensajeDeAccesos(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return mensajeErrorHttp(error);
    }
    return 'No fue posible completar la operación.';
  }
}
