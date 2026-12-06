import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

const resultRegion = () =>
  screen.getByRole('heading', { name: /hasil konversi/i }).closest('section') as HTMLElement;

const input = () => screen.getByLabelText(/masukkan bilangan/i);

describe('App', () => {
  it('mengonversi input biner secara langsung', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(input(), '101101');

    const results = resultRegion();
    expect(within(results).getByText('10 1101')).toBeInTheDocument();
    expect(within(results).getByText('55')).toBeInTheDocument();
    expect(within(results).getByText('45')).toBeInTheDocument();
    expect(within(results).getByText('2D')).toBeInTheDocument();
  });

  it('memvalidasi two’s complement dan mendukung output sebagai input', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /desimal \(10\)/i }));
    await user.type(input(), '255');
    await user.click(screen.getByRole('switch', { name: /two's complement/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/-128 sampai 127/);

    await user.click(screen.getByRole('button', { name: '16-bit' }));

    const results = resultRegion();
    expect(within(results).getByText('00FF')).toBeInTheDocument();
    expect(within(results).getByText('0000 0000 1111 1111')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: /jadikan hasil heksadesimal.*sebagai input/i,
      }),
    );

    expect(input()).toHaveValue('00FF');
    expect(
      screen.getByLabelText(/masukkan bilangan \(heksadesimal\)/i),
    ).toBeInTheDocument();
  });

  it('menampilkan langkah konversi saat dibuka', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /desimal \(10\)/i }));
    await user.type(input(), '45');
    const summary = screen.getByText('Langkah Konversi').closest('summary');
    if (!summary) throw new Error('Summary langkah konversi tidak ditemukan');
    await user.click(summary);

    const details = summary.closest('details') as HTMLElement;
    expect(await within(details).findByText('45 ÷ 2')).toBeInTheDocument();
    expect(within(details).getByText('10 1101')).toBeInTheDocument();
  });

  it('menyinkronkan state ke URL dan menyimpan tema', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(input(), '101');
    await waitFor(() => {
      const params = new URLSearchParams(window.location.search);
      expect(params.get('v')).toBe('101');
      expect(params.get('b')).toBe('2');
    });

    await user.click(screen.getByRole('button', { name: /gunakan tema gelap/i }));

    expect(document.documentElement).toHaveClass('dark');
    expect(window.localStorage.getItem('konversi:theme')).toBe('dark');
  });
});
