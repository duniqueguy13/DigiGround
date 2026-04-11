// Cosmic-themed adjectives for BLURR Drop
const adjectives = [
  'stellar', 'cosmic', 'nebula', 'quantum', 'astral', 'lunar', 'solar',
  'galactic', 'celestial', 'radiant', 'blazing', 'glowing', 'shimmering',
  'ethereal', 'mystic', 'aurora', 'nova', 'pulsar', 'comet', 'meteor',
  'orbital', 'starry', 'void', 'plasma', 'photon', 'gravity', 'warp',
  'hyper', 'ultra', 'mega', 'super', 'turbo', 'rapid', 'swift', 'flash',
  'bright', 'vivid', 'neon', 'electric', 'magnetic', 'atomic', 'nuclear',
  'fusion', 'crystal', 'diamond', 'prism', 'spectrum', 'rainbow', 'chrome',
  'titanium', 'platinum', 'golden', 'silver', 'bronze', 'copper', 'iron'
];

const animals = [
  'phoenix', 'dragon', 'pegasus', 'griffin', 'unicorn', 'kraken', 'hydra',
  'falcon', 'eagle', 'hawk', 'raven', 'owl', 'sparrow', 'hummingbird',
  'wolf', 'fox', 'bear', 'lion', 'tiger', 'panther', 'leopard', 'cheetah',
  'dolphin', 'whale', 'shark', 'octopus', 'squid', 'manta', 'seahorse',
  'cobra', 'viper', 'python', 'anaconda', 'gecko', 'chameleon', 'iguana',
  'stallion', 'mustang', 'zebra', 'gazelle', 'antelope', 'buffalo', 'rhino',
  'lynx', 'jaguar', 'puma', 'cougar', 'bobcat', 'ocelot', 'serval',
  'otter', 'beaver', 'badger', 'weasel', 'ferret', 'mink', 'stoat'
];

/**
 * Generates a unique name in the format: adjective-adjective-animal
 * Example: stellar-cosmic-phoenix, quantum-blazing-dragon
 */
export function generateAdjectiveAnimalName(): string {
  const adj1 = adjectives[Math.floor(Math.random() * adjectives.length)];
  let adj2 = adjectives[Math.floor(Math.random() * adjectives.length)];
  
  // Ensure adjectives are different
  while (adj2 === adj1) {
    adj2 = adjectives[Math.floor(Math.random() * adjectives.length)];
  }
  
  const animal = animals[Math.floor(Math.random() * animals.length)];
  
  return `${adj1}-${adj2}-${animal}`;
}

/**
 * Validates if a string matches the adjective-adjective-animal format
 */
export function isValidDropName(name: string): boolean {
  const parts = name.split('-');
  if (parts.length !== 3) return false;
  
  const [adj1, adj2, animal] = parts;
  return (
    adjectives.includes(adj1) &&
    adjectives.includes(adj2) &&
    animals.includes(animal)
  );
}
