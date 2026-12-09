import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { BAND_FILL, petalBand } from '@/components/brand/chakra-geometry';
import { ChakraFlower } from '@/components/brand/ChakraFlower';
import { CuppedHands } from '@/components/brand/CuppedHands';
import { Button } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';

describe('ChakraFlower', () => {
  it('has exactly 24 petals', () => {
    const { container } = render(<ChakraFlower />);
    expect(container.querySelectorAll('[data-petal]')).toHaveLength(24);
  });

  it('colours by angle: saffron top, ivory middle, green bottom (9 / 6 / 9)', () => {
    const { container } = render(<ChakraFlower />);
    const petals = [...container.querySelectorAll<SVGPathElement>('[data-petal]')];
    const fills = (band: string) =>
      petals.filter((p) => p.dataset.band === band).map((p) => p.getAttribute('fill'));

    expect(fills('top')).toEqual(Array(9).fill('#FF9933'));
    expect(fills('middle')).toEqual(Array(6).fill('#FAF7F0'));
    expect(fills('bottom')).toEqual(Array(9).fill('#138808'));
    // straight up, straight sideways, straight down
    expect([petalBand(0), petalBand(6), petalBand(12), petalBand(18)]).toEqual([
      'top',
      'middle',
      'bottom',
      'middle',
    ]);
    expect(BAND_FILL.top).toBe('#FF9933');
  });

  it('has a violet radial core and 24 spokes', () => {
    const { container } = render(<ChakraFlower />);
    const stops = [...container.querySelectorAll('radialGradient stop')].map((s) =>
      s.getAttribute('stop-color'),
    );
    expect(stops).toEqual(['#7B6FC0', '#5B4FB0']);
    expect(container.querySelectorAll('[data-spokes] line')).toHaveLength(24);
  });

  it('is labelled by default and hidden when decorative', () => {
    const { rerender, container } = render(<ChakraFlower />);
    expect(
      screen.getByRole('img', { name: 'Hothur Foundation chakra flower' }),
    ).toBeInTheDocument();
    rerender(<ChakraFlower decorative />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('passes every petal to petalRef for GSAP', () => {
    const petalRef = vi.fn();
    render(<ChakraFlower petalRef={petalRef} />);
    const indices = petalRef.mock.calls.filter(([el]) => el).map(([, i]) => i);
    expect(indices).toEqual(Array.from({ length: 24 }, (_, i) => i));
  });
});

describe('CuppedHands', () => {
  it('draws two normalised paths for stroke-dashoffset animation', () => {
    const { container } = render(<CuppedHands />);
    const paths = container.querySelectorAll('path[pathLength="1"]');
    expect(paths).toHaveLength(2);
  });
});

describe('Button', () => {
  it('announces busy, shows the spinner and ignores clicks while loading', () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick} icon={<svg data-testid="icon" />}>
        Donate
      </Button>,
    );
    const button = screen.getByRole('button', { name: /donate/i });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled(); // keeps focus
    expect(button).toHaveTextContent('Loading');
    expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders the child element with asChild', () => {
    render(
      <Button asChild variant="secondary">
        <a href="/donate">Donate</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Donate' });
    expect(link).toHaveAttribute('href', '/donate');
    expect(link).toHaveAttribute('data-variant', 'secondary');
  });
});

describe('SectionHeading', () => {
  it('stacks lines and highlights the word in saffron', () => {
    render(<SectionHeading title={['A tradition', 'of giving']} highlight="giving" id="h" />);
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('A traditionof giving');
    expect(screen.getByText('giving')).toHaveClass('text-saffron');
  });
});
