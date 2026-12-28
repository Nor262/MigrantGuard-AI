import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cloudinaryConfig, isAvatarImage, sign } from './avatar';

test('reads the Cloudinary address and signs as Cloudinary documents it', () => {
  assert.deepEqual(cloudinaryConfig('cloudinary://123:ab-c_d@my-cloud'), {
    key: '123',
    secret: 'ab-c_d',
    cloud: 'my-cloud',
  });
  assert.equal(cloudinaryConfig('cloudinary://<key>:<secret>@name'), null);
  assert.equal(cloudinaryConfig(''), null);
  // Example from Cloudinary's "generating authentication signatures" guide.
  assert.equal(
    sign(
      { timestamp: '1315060510', public_id: 'sample_image', eager: 'w_400,h_300,c_pad|w_260,h_200,c_crop' },
      'abcd',
    ),
    'bfd09f95f331f558cbd1320e67aa8d488770583e',
  );
});

test('only real JPEG, PNG or WebP within the limit', () => {
  const url = (type: string, bytes: Buffer) => `data:image/${type};base64,${bytes.toString('base64')}`;
  const jpeg = Buffer.from('ffd8ffe000104a46494600', 'hex');
  assert.ok(isAvatarImage(url('jpeg', jpeg)));
  assert.ok(!isAvatarImage(url('png', jpeg)));
  assert.ok(!isAvatarImage(url('svg+xml', Buffer.from('<svg/>'))));
  assert.ok(!isAvatarImage('https://example.test/a.jpg'));
  assert.ok(!isAvatarImage(url('jpeg', Buffer.concat([jpeg, Buffer.alloc(3 * 1024 * 1024)]))));
});
