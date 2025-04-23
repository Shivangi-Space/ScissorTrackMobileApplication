import {OCP_APIM_SUBSCRIPTION_KEY, CONTENT_TYPE} from '@env';

const headers: any = {
  'content-Type': CONTENT_TYPE,
  'Ocp-Apim-Subscription-Key': OCP_APIM_SUBSCRIPTION_KEY,
};

export default headers;
