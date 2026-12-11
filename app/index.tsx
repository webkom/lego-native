import { Redirect } from 'expo-router';

// Start environment variable validation
import 'env';

const Page = () => {
  return <Redirect href={'/authed(tabs)/home'} />;
};

export default Page;
