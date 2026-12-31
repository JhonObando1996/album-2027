import { describe, expect, it } from 'vitest';
import { esDemo, esRepositorioGitHub } from '../../src/lib/domain/enlaces';
import { diaDe, fechaLarga, numeroDeCarta } from '../../src/lib/domain/formato';
import { contenidoDe, urlCrear, urlEditar } from '../../src/lib/domain/publicacion';
import { crearEntrada, estadoDe } from '../../src/lib/domain/reglas';
import { RETOS } from '../../src/lib/domain/retos';
import type { Entradas } from '../../src/lib/domain/tipos';

const entrada = crearEntrada({ repo: 'https://github.com/a/b', demo: 'https://demo.dev/?x=1&y=2' }, '2027-01-03');
const estados = (entradas: Entradas, porPegar = 0) => ([1, 2, 3, 4] as const).map((n) => estadoDe({ entradas, porPegar }, n));

describe('estados de un reto', () => {
  it('sin archivos, solo el primero está disponible', () => {
    expect(estados({})).toEqual(['disponible', 'bloqueado', 'bloqueado', 'bloqueado']);
  });

  it('completado con links válidos, y desbloquea el siguiente', () => {
    expect(estados({ 1: entrada })).toEqual(['completado', 'disponible', 'bloqueado', 'bloqueado']);
    expect(estados({ 1: entrada, 2: entrada, 3: entrada, 4: entrada })).toEqual(['completado', 'completado', 'completado', 'completado']);
  });

  it('lo publicado nunca pasa por el sobre: solo lo que se completa en ese momento', () => {
    const publicados = { 1: entrada, 2: entrada, 3: entrada };
    expect(estados(publicados)).toEqual(['completado', 'completado', 'completado', 'disponible']);
    expect(estados({ ...publicados, 4: entrada }, 4)).toEqual(['completado', 'completado', 'completado', 'sobre']);
  });

  it('un archivo con links inválidos no completa', () => {
    expect(estados({ 1: { ...entrada, demo: '' } })[0]).toBe('disponible');
    expect(estados({ 1: { ...entrada, repo: 'https://gitlab.com/a/b' } })[0]).toBe('disponible');
  });

  it('no cuenta si falta uno anterior', () => {
    expect(estados({ 2: entrada })).toEqual(['disponible', 'bloqueado', 'bloqueado', 'bloqueado']);
  });

  it('el siguiente sigue cerrado mientras la carta no se pegue', () => {
    expect(estados({ 1: entrada }, 1)).toEqual(['sobre', 'bloqueado', 'bloqueado', 'bloqueado']);
  });
});

describe('links', () => {
  it('el repositorio debe ser de GitHub y la demo, https', () => {
    expect(esRepositorioGitHub('https://github.com/usuario/proyecto')).toBe(true);
    expect(esRepositorioGitHub('https://github.com/usuario')).toBe(false);
    expect(esDemo('https://ejemplo.dev')).toBe(true);
    expect(esDemo('http://ejemplo.dev')).toBe(false);
    expect(esDemo('javascript:alert(1)')).toBe(false);
  });
});

describe('publicación', () => {
  it('la dirección de GitHub lleva el archivo y su contenido bien codificados', () => {
    const url = new URL(urlCrear(2, entrada));
    expect(url.origin + url.pathname).toBe('https://github.com/JhonObando1996/album-2027/new/main');
    expect(url.searchParams.get('filename')).toBe('retos/2.json');
    expect(JSON.parse(url.searchParams.get('value')!)).toEqual(entrada);
    expect(url.searchParams.get('value')).toBe(contenidoDe(entrada));
    expect(urlEditar(2)).toBe('https://github.com/JhonObando1996/album-2027/edit/main/retos/2.json');
  });

  it('numera las cartas de 01 a 48 y escribe las fechas', () => {
    expect([numeroDeCarta(1), numeroDeCarta(4, 12)]).toEqual(['01', '48']);
    expect(diaDe(new Date(2027, 0, 3, 23, 30))).toBe('2027-01-03');
    expect(fechaLarga('2027-01-03')).toBe('3 de enero de 2027');
    expect(fechaLarga('')).toBe('');
  });

  it('cada reto dice qué incluye', () => {
    expect(RETOS.every((r) => r.incluye.length === 9)).toBe(true);
  });
});
