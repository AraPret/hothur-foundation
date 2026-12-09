import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import HomePage from '@/app/(site)/page';

describe('HomePage', () => {
  it('renders the coming-soon placeholder', () => {
    render(<HomePage />);
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hothur Foundation' })).toBeInTheDocument();
  });
});
