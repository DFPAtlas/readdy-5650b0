import { useState } from 'react';
import PageLayout from '@/components/feature/PageLayout';
import SupportHero from '@/pages/support/components/SupportHero';
import SupportSectionsA from '@/pages/support/components/SupportSectionsA';
import SupportSectionsB from '@/pages/support/components/SupportSectionsB';
import SupportSectionsC from '@/pages/support/components/SupportSectionsC';
import SupportClosing from '@/pages/support/components/SupportClosing';

export default function Support() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <PageLayout>
      <SupportHero searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <SupportSectionsA searchQuery={searchQuery} />
      <SupportSectionsB />
      <SupportSectionsC />
      <SupportClosing searchQuery={searchQuery} />
    </PageLayout>
  );
}