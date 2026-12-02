import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useNovedad } from './useNovedad';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('useNovedad', () => {
  it('no avisa con la primera lectura', () => {
    const { result } = renderHook(({ n }) => useNovedad(n), { initialProps: { n: 3 } });
    expect(result.current).toBe(false);
  });

  it('no avisa mientras no haya dato (undefined) y tampoco al llegar el primero', () => {
    const { result, rerender } = renderHook(({ n }) => useNovedad(n), { initialProps: { n: undefined as number | undefined } });
    expect(result.current).toBe(false);
    rerender({ n: 4 });
    expect(result.current).toBe(false);
  });

  it('avisa cuando la cantidad sube y se apaga solo despues del tiempo', () => {
    const { result, rerender } = renderHook(({ n }) => useNovedad(n, 6000), { initialProps: { n: 2 } });

    rerender({ n: 3 });
    expect(result.current).toBe(true);

    act(() => { vi.advanceTimersByTime(5999); });
    expect(result.current).toBe(true);
    act(() => { vi.advanceTimersByTime(2); });
    expect(result.current).toBe(false);
  });

  it('no avisa cuando la cantidad baja o se mantiene', () => {
    const { result, rerender } = renderHook(({ n }) => useNovedad(n), { initialProps: { n: 5 } });
    rerender({ n: 4 });
    expect(result.current).toBe(false);
    rerender({ n: 4 });
    expect(result.current).toBe(false);
  });

  it('si la cantidad cambia otra vez durante el aviso, igual se apaga al terminar', () => {
    const { result, rerender } = renderHook(({ n }) => useNovedad(n, 6000), { initialProps: { n: 1 } });
    rerender({ n: 2 });          // novedad
    act(() => { vi.advanceTimersByTime(2000); });
    rerender({ n: 1 });          // baja (alguien la tomo): no debe dejar el aviso colgado
    act(() => { vi.advanceTimersByTime(6000); });
    expect(result.current).toBe(false);
  });

  it('una nueva alza reinicia el tiempo del aviso', () => {
    const { result, rerender } = renderHook(({ n }) => useNovedad(n, 6000), { initialProps: { n: 0 } });
    rerender({ n: 1 });
    act(() => { vi.advanceTimersByTime(4000); });
    rerender({ n: 2 });
    act(() => { vi.advanceTimersByTime(4000); });
    expect(result.current).toBe(true);   // 4 s desde la ultima alza
    act(() => { vi.advanceTimersByTime(2100); });
    expect(result.current).toBe(false);
  });
});
