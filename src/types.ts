export type Label = {
  name: string
  street: string
  postalCode: string
  city: string
  country: string
  email: string
  phone: string
  note: string
  headline: string
}

export type LabelField = keyof Label
