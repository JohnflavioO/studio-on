export interface ProposalItem {
  id: string;
  text: string;
  included: boolean;
}

export interface Proposal {
  id: string;
  slug: string;
  clientName: string;
  companyName: string;
  serviceType: string;
  description: string;
  items: ProposalItem[];
  setupFee: string;
  monthlyFee: string;
  observations: string;
  stripeLink: string;
  whatsappLink: string;
  status: 'draft' | 'sent' | 'accepted';
  createdAt: string;
}

export const saveProposal = (proposal: Proposal) => {
  const proposals = getProposals();
  const index = proposals.findIndex(p => p.id === proposal.id);
  if (index >= 0) {
    proposals[index] = proposal;
  } else {
    proposals.push(proposal);
  }
  localStorage.setItem('studio-on-proposals', JSON.stringify(proposals));
};

export const getProposals = (): Proposal[] => {
  const data = localStorage.getItem('studio-on-proposals');
  return data ? JSON.parse(data) : [];
};

export const getProposalBySlug = (slug: string): Proposal | undefined => {
  return getProposals().find(p => p.slug === slug);
};
