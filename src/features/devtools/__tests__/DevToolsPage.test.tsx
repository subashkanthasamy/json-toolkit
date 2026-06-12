import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent as fe } from '@testing-library/react';
import { DevToolsPage } from '../DevToolsPage';

describe('DevToolsPage (card grid)', () => {
  it('shows a tool grid and opens Base64', () => {
    render(<DevToolsPage />);
    expect(screen.getByLabelText('Tool grid')).toBeInTheDocument();
    fe.click(screen.getByRole('button', { name: /Base64/ }));
    fe.change(screen.getByLabelText('Base64 input'), { target: { value: 'hi' } });
    fe.click(screen.getByRole('button', { name: 'Encode' }));
    expect(screen.getByLabelText('Base64 output')).toHaveValue('aGk=');
  });

  it('navigates back to the grid', () => {
    render(<DevToolsPage />);
    fe.click(screen.getByRole('button', { name: /JWT Decoder/ }));
    expect(screen.getByLabelText('JWT input')).toBeInTheDocument();
    fe.click(screen.getByRole('button', { name: /Back to tools/ }));
    expect(screen.getByLabelText('Tool grid')).toBeInTheDocument();
  });

  it('opens the Number Base tool and converts', () => {
    render(<DevToolsPage />);
    fe.click(screen.getByRole('button', { name: /Number Base/ }));
    fe.change(screen.getByLabelText('Number value'), { target: { value: '255' } });
    // default from=10 to=16
    expect(screen.getByLabelText('Base result')).toHaveTextContent('ff');
  });

  it('opens Text Case and shows conversions', () => {
    render(<DevToolsPage />);
    fe.click(screen.getByRole('button', { name: /Text Case/ }));
    fe.change(screen.getByLabelText('Text case input'), { target: { value: 'hello world' } });
    expect(screen.getByLabelText('Case results')).toHaveTextContent('helloWorld');
  });

  it('opens the Regex tester and finds matches', () => {
    render(<DevToolsPage />);
    fe.click(screen.getByRole('button', { name: /Regex Tester/ }));
    fe.change(screen.getByLabelText('Regex pattern'), { target: { value: '\\d+' } });
    fe.change(screen.getByLabelText('Regex test text'), { target: { value: 'a1 b22' } });
    expect(screen.getByLabelText('Regex matches')).toHaveTextContent('"1"');
  });
});
