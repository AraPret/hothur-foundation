import { getHeaderData } from '@/lib/navigation';

import { HeaderClient } from './HeaderClient';

/** Site header (master plan §5). Loads the menu and search data on the server. */
export async function Header() {
  return <HeaderClient data={await getHeaderData()} />;
}
