import type { Listing } from "@/types/listing"
import type { DistributionChannel } from "@/types/publication"

// ─── Adapter interface (portal-agnostic) ─────────────────────────────────────
export interface PublishResult {
  externalId:  string
  externalUrl: string
}

export interface PortalAdapter {
  channelSlug: string
  publish(listing: Listing, channel: DistributionChannel): Promise<PublishResult>
  update(listing: Listing, externalId: string, channel: DistributionChannel): Promise<void>
  unpublish(externalId: string, channel: DistributionChannel): Promise<void>
  checkStatus(externalId: string): Promise<DistributionChannel["isActive"]>
}

// ─── Mock adapter (active for all channels until real APIs are connected) ────
class MockPortalAdapter implements PortalAdapter {
  channelSlug: string

  constructor(slug: string) {
    this.channelSlug = slug
  }

  async publish(listing: Listing, channel: DistributionChannel): Promise<PublishResult> {
    // Simulate network latency
    await new Promise((r) => setTimeout(r, 300 + Math.random() * 400))

    const fakeId = `${channel.slug}-${listing.id.slice(0, 8)}-${Date.now()}`
    const fakeUrl = `https://${channel.slug.replace("_", "")}.cl/propiedad/${fakeId}`

    return { externalId: fakeId, externalUrl: fakeUrl }
  }

  async update(_listing: Listing, _externalId: string): Promise<void> {
    await new Promise((r) => setTimeout(r, 200))
  }

  async unpublish(_externalId: string): Promise<void> {
    await new Promise((r) => setTimeout(r, 150))
  }

  async checkStatus(_externalId: string): Promise<boolean> {
    return true
  }
}

// ─── Future adapters (placeholder — uncomment and implement when APIs available)
//
// class YapoAdapter implements PortalAdapter { ... }
// class TocTocAdapter implements PortalAdapter { ... }
// class PortalInmobiliarioAdapter implements PortalAdapter { ... }

// ─── Registry ────────────────────────────────────────────────────────────────
const registry = new Map<string, PortalAdapter>()

function getAdapter(channelSlug: string): PortalAdapter {
  if (!registry.has(channelSlug)) {
    registry.set(channelSlug, new MockPortalAdapter(channelSlug))
  }
  return registry.get(channelSlug)!
}

export { getAdapter }
