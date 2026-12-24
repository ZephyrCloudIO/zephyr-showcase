import ReactTestRenderer from 'react-test-renderer';
import NotesList from '../src/notes-list/notes-list';

test('shows the text of the first HTML tag as the title', async () => {
  const note = { id: '1', content: '<h1>First note</h1>', createdAt: 0 };
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <NotesList notes={[note]} onNotePress={() => {}} />
    );
  });

  expect(JSON.stringify(renderer?.toJSON())).toContain('"First note"');
});
