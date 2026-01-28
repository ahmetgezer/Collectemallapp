import React, { useState } from 'react';
import AccordionMenu from './AccordionMenu';
import Select from './Select';
import Chip from './Chip';

// Example category data structure
const categories = [
  {
    id: 'comics',
    name: 'Comics',
    children: [
      {
        id: 'superhero',
        name: 'Superhero',
        children: [
          { id: 'marvel', name: 'Marvel' },
          { id: 'dc', name: 'DC' },
        ],
      },
    ],
  },
  {
    id: 'figures',
    name: 'Figures',
    children: [
      { id: 'model-cars', name: 'Model Cars' },
      { id: 'action-figures', name: 'Action Figures' },
    ],
  },
];

function DrilldownCategorySelector({ onSelect }) {
  const [path, setPath] = useState([]);
  const [currentCategories, setCurrentCategories] = useState(categories);

  const handleSelect = (category) => {
    setPath([...path, category]);
    if (category.children) {
      setCurrentCategories(category.children);
    } else {
      if (onSelect) onSelect([...path, category]);
    }
  };

  const handleChipRemove = (index) => {
    const newPath = path.slice(0, index);
    setPath(newPath);
    let cats = categories;
    for (let i = 0; i < index; i++) {
      cats = cats.find((c) => c.id === newPath[i].id)?.children || [];
    }
    setCurrentCategories(cats);
  };

  return (
    <>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {path.map((cat, idx) => (
          <Chip key={cat.id} label={cat.name} onRemove={() => handleChipRemove(idx)} />
        ))}
      </View>
      <AccordionMenu items={currentCategories} onSelect={handleSelect} />
    </>
  );
}

export default DrilldownCategorySelector;
