import type { ComponentPropsWithRef } from 'react';

type PageLinkProps=ComponentPropsWithRef<'a'> & {href:string};

// Let visitors navigate normally, including browser Back and opening their own tab.
export function PageLink({href,...props}:PageLinkProps){
  return <a {...props} href={href}/>;
}
