import logo from '../../assets/shop-logo.jpg'
export default function Logo({ height = 40 }) {
  return <img className="logo" src={logo} alt="FAQiRi" style={{ height }} />
}
