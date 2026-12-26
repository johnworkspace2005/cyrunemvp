import type { ComponentPropsWithRef } from 'react';

type PageLinkProps=ComponentPropsWithRef<'a'> & {href:string};

// Native links keep the source page's scroll position and any form edits intact.
export function PageLink({href,...props}:PageLinkProps){
  if(href.startsWith('#'))return <a {...props} href={href}/>;
  return <a {...props} href={href} target="_blank" rel="noopener"
    title="Opens in a new tab" aria-description="Opens in a new tab"/>;
}
