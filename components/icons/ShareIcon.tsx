import React from 'react';

const ShareIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.195.025.39.042.586.042h2.404a2.25 2.25 0 000-2.186m-2.99 2.186c-.195-.025-.39-.042-.586-.042a2.25 2.25 0 00-2.25 2.25v2.25m2.25-4.5h2.404a2.25 2.25 0 010 2.186m-2.404-2.186a2.25 2.25 0 00-2.25-2.25v-2.25m2.25 4.5v2.25m0-2.25a2.25 2.25 0 012.25-2.25h2.25m-4.5 0a2.25 2.25 0 00-2.25 2.25v2.25m2.25-4.5a2.25 2.25 0 012.25-2.25h2.25m-4.5 0a2.25 2.25 0 00-2.25 2.25v2.25" />
    </svg>
);

export default ShareIcon;
