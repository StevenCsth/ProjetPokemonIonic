import { render, screen } from '@testing-library/react';
import App from './App';

// L'API est mockée : aucun appel réseau dans les tests.
vi.mock('./api/pokeapi', () => ({
  getPokemonList: () =>
    Promise.resolve([
      { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
      { name: 'charmander', url: 'https://pokeapi.co/api/v2/pokemon/4/' },
    ]),
  getTypesIndex: () => Promise.resolve({ bulbasaur: ['grass', 'poison'], charmander: ['fire'] }),
}));

test('affiche la navigation et la liste des Pokémon sur la page d’accueil', async () => {
  const { unmount } = render(<App />);

  expect(screen.getByText('Pokédex')).toBeInTheDocument();
  // La page Home est chargée à la demande, puis la liste arrive de l'API.
  expect(await screen.findByText('charmander')).toBeInTheDocument();
  expect(screen.getByText('bulbasaur')).toBeInTheDocument();

  unmount();
});
