import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConverterPage } from '../ConverterPage';

describe('ConverterPage', () => {
  it('converts JSON to YAML by default', () => {
    render(<ConverterPage />);
    fireEvent.change(screen.getByLabelText('Converter input'), { target: { value: '{"a":1}' } });
    expect(screen.getByLabelText('Converter output')).toHaveValue('a: 1\n');
  });

  it('switches mode to CSV → JSON and converts', () => {
    render(<ConverterPage />);
    fireEvent.change(screen.getByLabelText('Conversion mode'), { target: { value: 'csv-json' } });
    fireEvent.change(screen.getByLabelText('Converter input'), { target: { value: 'a,b\n1,x' } });
    expect(JSON.parse((screen.getByLabelText('Converter output') as HTMLTextAreaElement).value)).toEqual([
      { a: 1, b: 'x' },
    ]);
  });

  it('shows an error status for invalid JSON', () => {
    render(<ConverterPage />);
    fireEvent.change(screen.getByLabelText('Converter input'), { target: { value: '{bad}' } });
    expect(screen.getByRole('status')).toHaveTextContent(/Invalid JSON/);
  });
});
