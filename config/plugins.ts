import { config } from "process";

module.exports = ({ env }) => ({
  upload: {
    config: {
      provider: 'cloudinary',
      providerOptions: {
        cloud_name: env('CLOUDINARY_NAME'),
        api_key: env('CLOUDINARY_KEY'),
        api_secret: env('CLOUDINARY_SECRET')
      }
    }
  }


  , graphql: {
    enabled: true,
    config: {
      endpoint: '/graphql',
      playgroundAlways: true,
      shadowCRUD: true,
      defaultLimit: 10,
      maxLimit: 100,
      apolloServer: {
        tracing: false,
      },
    },
  },
});
