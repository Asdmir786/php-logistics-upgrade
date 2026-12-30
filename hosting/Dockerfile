FROM wordpress:7.2-php8.4-apache@sha256:0e2cddfaa14243973d6954a01d82f73e6c493cb350b4458a1a9230694118b311
ENTRYPOINT []
CMD ["apache2-foreground"]
RUN printf 'expose_php=Off\ndisplay_errors=Off\nfile_uploads=Off\npost_max_size=32K\n' > /usr/local/etc/php/conf.d/store.ini
COPY hosting/entry.php /var/www/html/index.php
WORKDIR /srv/site
COPY app app
COPY public/index.php public/index.php
RUN mkdir var && chown www-data:www-data var
COPY public/icons public/icons
COPY public/mark.svg public/mark.svg
