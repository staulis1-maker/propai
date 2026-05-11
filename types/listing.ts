export interface GeneratedContent {
  title:            string
  description:      string
  shortDescription: string
  portalCopy:       string
  socialCopy:       string
  highlights:       string[]
  idealFor:         string
  callToAction:     string
}

// Generated once after the main ficha — platform-specific variants
export interface SocialContent {
  instagram:    string  // caption + hashtags, lifestyle-first
  facebook:     string  // engaging post, link-preview friendly
  linkedin:     string  // professional, investment/ROI angle
  whatsapp:     string  // personal, direct, share-ready
  adCopy:       string  // Facebook/Google Ads, benefit-focused
  emailSubject: string  // subject line, max 50 chars
  emailBody:    string  // professional email body
}

export interface Listing {
  id:          string
  userId:      string

  propertyType:     string
  operation:        string
  commune:          string
  address:          string
  price:            number
  currency:         string
  squareMeters:     number
  bedrooms:         number
  bathrooms:        number
  parking:          number
  amenities:        string[]
  basicDescription: string

  generatedTitle:       string
  generatedDescription: string
  generatedShortDesc:   string
  generatedPortalCopy:  string
  generatedSocialCopy:  string
  generatedHighlights:  string[]
  generatedIdealFor:    string
  generatedCta:         string
  generatedSocial:        SocialContent | null       // null for listings before social feature
  propertyIntelligence:   import("./intelligence").PropertyIntelligence | null

  createdAt: string
}

export interface GenerateListingResponse {
  listing: Listing
}

export type StreamEvent =
  | { type: "chunk"; text: string }
  | { type: "complete"; listing: Listing }
  | { type: "error"; message: string }
