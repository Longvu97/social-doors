import Image from "next/image";

export default function LogoAuth() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
      <Image src='/logos/logo.png' alt='social-doors-logo' width={120} height={120} />
    </div>
  )
}
