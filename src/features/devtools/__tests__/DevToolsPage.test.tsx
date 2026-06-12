import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DevToolsPage } from '../DevToolsPage';

describe('DevToolsPage', () => {
  it('encodes Base64 by default', () => {
    render(<DevToolsPage />);
    fireEvent.change(screen.getByLabelText('Base64 input'), { target: { value: 'hi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Encode' }));
    expect(screen.getByLabelText('Base64 output')).toHaveValue('aGk=');
  });

  it('switches to the JWT tool and decodes a token', () => {
    render(<DevToolsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'JWT Decoder' }));
    const token =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
      'eyJzdWIiOiIxIiwibmFtZSI6IkFkYSJ9.sig';
    fireEvent.change(screen.getByLabelText('JWT input'), { target: { value: token } });
    expect(screen.getByText(/"name": "Ada"/)).toBeInTheDocument();
  });

  it('generates a UUID', () => {
    render(<DevToolsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'UUID' }));
    fireEvent.click(screen.getByRole('button', { name: 'Generate' }));
    const list = screen.getByLabelText('UUID list');
    expect(list.querySelectorAll('[data-uuid]').length).toBe(1);
  });

  it('converts an epoch timestamp', () => {
    render(<DevToolsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Timestamp' }));
    fireEvent.change(screen.getByLabelText('Epoch input'), { target: { value: '0' } });
    expect(screen.getByLabelText('Epoch result')).toHaveTextContent('1970-01-01T00:00:00.000Z');
  });
});
