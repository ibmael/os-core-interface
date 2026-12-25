import { routes } from './app.routes';
import { GlassPage } from './concepts/glass/glass-page';
import { SHAPES, glassGeometry } from './concepts/glass/glass-shapes';
import { TestBed } from '@angular/core/testing';
import { splitWord } from './concepts/glass/letters';
import { ContactForm } from './concepts/shared/contact-form';
import { EN, LINKS } from './profile';
import { AR } from './profile.ar';

describe('landing page', () => {
  it.each([
    ['', EN],
    ['ar', AR],
  ])('opens the glass page at "/%s" in its language', async (path, profile) => {
    const route = routes.find((r) => r.path === path)!;
    expect(await route.loadComponent!()).toBe(GlassPage);
    expect(route.data!['profile']).toBe(profile);
  });

  it('takes a name apart without cutting joined Arabic letters', () => {
    expect(splitWord('Ibrahim')).toEqual(['I', 'b', 'r', 'a', 'h', 'i', 'm']);
    expect(splitWord('إبراهيم')).toEqual(['إ', 'بر', 'ا', 'هيم']);
    expect(splitWord('الغندور')).toEqual(['ا', 'لغند', 'و', 'ر']);
  });

  it('says the same things in both languages', () => {
    const outline = (value: unknown): unknown =>
      typeof value === 'object' && value
        ? Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, outline(inner)]))
        : typeof value;
    expect(outline(AR)).toEqual(outline(EN));
    expect(AR.projects.map((p) => p.id)).toEqual(EN.projects.map((p) => p.id));
    expect(AR.ui.shapes).toHaveLength(SHAPES.length);
  });

  it('only asks for shapes that exist', () => {
    [...EN.skills, ...AR.skills].forEach((skill) => expect(SHAPES[skill.shape]).toBeDefined());
  });

  it('gives every shape the same points, so they can morph', () => {
    const glass = glassGeometry();
    const count = glass.getAttribute('position').count;
    expect(glass.morphAttributes['position']).toHaveLength(SHAPES.length - 1);
    glass.morphAttributes['position']!.forEach((shape) => {
      expect(shape.count).toBe(count);
      expect(Array.from(shape.array).every(Number.isFinite)).toBe(true);
    });
  });

  it('hands a complete message to the visitor’s mail app, and nothing before that', () => {
    const opened: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      opened.push(this.href);
    });
    const fixture = TestBed.createComponent(ContactForm);
    fixture.componentRef.setInput('text', EN.form);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const submit = () => {
      page.querySelector('form')!.dispatchEvent(new Event('submit'));
      fixture.detectChanges();
    };
    const type = (id: string, value: string) => {
      const field = page.querySelector<HTMLInputElement>(`#${id}`)!;
      field.value = value;
      field.dispatchEvent(new Event('input'));
    };

    type('name', 'Sara & Co');
    type('email', 'sara@example.com');
    submit();
    expect(opened).toEqual([]);
    expect(page.textContent).toContain(EN.form.message.error);

    type('message', 'Hello? Yes');
    submit();
    const url = new URL(opened[0]);
    expect(url.pathname).toBe(LINKS.email);
    expect(url.searchParams.get('subject')).toBe('Sara & Co');
    expect(url.searchParams.get('body')).toBe('Hello? Yes\n\nSara & Co\nsara@example.com');
    expect(page.textContent).toContain(EN.form.mail);
    click.mockRestore();
  });
});
