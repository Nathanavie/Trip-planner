import React from 'react';

const GoogleMapsIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path fill="currentColor" d="M512 0C323.008 0 186.304 135.552 186.304 322.816c0 62.464 16.512 119.552 45.44 170.88l273.984 529.28 277.12-529.28c28.928-51.328 45.44-108.416 45.44-170.88C837.696 135.552 700.992 0 512 0zm0 488.576C426.368 488.576 357.248 419.456 357.248 333.824S426.368 179.072 512 179.072c85.632 0 154.752 69.12 154.752 154.752S597.632 488.576 512 488.576z" />
  </svg>
);

export default GoogleMapsIcon;
