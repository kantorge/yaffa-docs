---
title: Install and Configure YAFFA using Docker on a VPS
sidebar_label: Install YAFFA using Docker on a VPS
sidebar_position: 4
description: Learn how to install and configure YAFFA on a VPS using Docker, and start managing your finances with ease.
---

# Install and Configure YAFFA using Docker on a VPS

This article will help you install a working instance of YAFFA on your VPS. It will guide you through the installation of YAFFA web application itself. In this tutorial we'll also apply some advanced configurations to use a custom subdomain and port for the application, and to set up HTTPS to access YAFFA.

:::tip

One advantage of this Docker-based setup is that you do not need to install Node.js, npm, or run the frontend build on the VPS host. The containerized deployment takes care of the application runtime without requiring a separate host-side Vite build.

:::

This guide uses the following providers for the VPS and other services. (No affiliation with any of the services mentioned.)
* Google Cloud Platform (GCP) for the VPS, with billing enabled. This is necessary even if you select the free tier of the VM. You can use any other VPS provider, but the steps may vary.
* [noip.com](https://noip.com) for the dynamic DNS service. You can use any similar providers, or any domains and subdomains you own, and can configure the DNS records.

## 1. Create a new VPS instance

Assuming that you have an account in GCP, and you have enabled billing, you can create a new VM instance using the following steps.

import EnableComputeEngineAPI from '/img/docker-vps-installation/1-gcp-enable-compute-engine-api.png';

1. <img src={EnableComputeEngineAPI} alt="Screenshot of enabling the Compute Engine API" className="zoomable img-12 img-float-right" /> If this is a new GCP project, then first you need to enable the Compute Engine API. If you are prompted to enable the API, click on the Enable button on the "APIs & Services" screen, where you get redirected. It can take up to a few minutes to enable the API. <br /><br />

import CreateGcpFirewallRule from '/img/docker-vps-installation/2-gcp-firewall-rule-main-settings.png';

2. <img src={CreateGcpFirewallRule} alt="Screenshot of the main settings of the Firewall rule to enable ports" className="zoomable img-25 img-float-right" /> Let's create a firewall rule to allow traffic on the ports that YAFFA uses. Open the [Firewall Policies](https://console.cloud.google.com/net-security/firewall-manager/firewall-policies/list) page in the GCP console. Click on the Create Firewall Rule button. These are the main settings you need to configure. Everything else can be left as default. (The screenshot includes the key settings only.)
    * **Name:** yaffa-vm-custom-ports
    * **Target tags:** yaffa-vm
    * **Source IPv4 ranges:** 0.0.0.0/0
      * Add your own IP address if you have a static one, and you want to restrict access to YAFFA.
    * **Specified protocols and ports**
      * **TCP:** 8400
      * Feel free to change this if you want to use different one. You can add 80 and 443 for HTTP and HTTPS respectively.

    Push the "Create" button to create the firewall rule.

import VmOsAndStorageSettings from '/img/docker-vps-installation/4-gcp-vm-settings-os-and-storage.png';
import VmCreatedAndRunning from '/img/docker-vps-installation/6-gcp-vm-created-and-running.png';

3. Let's proceed to creating the virtual machine. Open the [VM Instances](https://console.cloud.google.com/compute/instances) page in the GCP console. Click on the Create Instance button. These are the main settings you need to configure. Everything else can be left as default.
    * **Machine configuration**
        * **Name:** yaffa-vm
        * **Region and zone:** Select a region closest to you, but this is not critical. The default is fine.
        * **Machine type:** Select the machine type you want. Be mindful of your selection due to the billing implications.

        <br />
        :::tip
        * In my experience, the `e2-micro` machine type that is part of the free tier offering of GCP is **NOT** sufficient to run YAFFA. I recommend using at least the `e2-small` machine type.
        * 10 GB of standard or balanced disk space is sufficient for the OS and the application. You can increase this if you want to store more data on the VM.
        :::

    * **OS and storage**
        * <img src={VmOsAndStorageSettings} alt="Screenshot of the OS and disk settings of the VM to be created" className="zoomable img-12 img-float-right" /> **Boot disk:** Select the OS image you want. The tutorial uses Ubuntu 22.04 LTS for x86/64 architecture. You can use any other OS, but the steps may vary.

    * **Networking**
        * **Network tags:** Add the network tag your created in the previous step, e.g `yaffa-vm`. This is necessary for the firewall rule to work.

    You can leave the rest of the settings as default. Push the "Create" button to create the VM instance. In a few minutes, the VM will be ready and running. You should see the green checkmark next to the VM name. Make note of the external IP address of the VM for the next steps.

    <img src={VmCreatedAndRunning} alt="Screenshot of the VM created and running" className="zoomable" />

## 2. Subdomain and dynamic DNS

import NoipEmptyDashboard from '/img/docker-vps-installation/7-noip-empty-dashboard.png';
import NoipHostnameSettings from '/img/docker-vps-installation/8-noip-dns-settings.png';

YAFFA can be accessed using the IP address of the VM, but it is more convenient to use a domain name. In this guide, we will use a subdomain of a DNS provider, but you can use any domain and subdomain you own. You need to configure the DNS records to point to the IP address of the VM.

    1. <img src={NoipEmptyDashboard} alt="Screenshot of the empty dashboard of noip.com" className="zoomable img-12 img-float-right" /> After registering and logging in to [noip.com](https://noip.com), you can create a new hostname. You can use the free tier of the service, but you need to confirm the hostname every 30 days. Click the "Add hostname" link to get started.

    2. <img src={NoipHostnameSettings} alt="Screenshot of the empty dashboard of noip.com" className="zoomable img-12 img-float-right" /> Select a hostname and a domain from the provided list. Add the external IP address of the VM in the "IPv4 address" field. You can leave the rest of the settings as default. Click the "Create Hostname" button to create the hostname.

## 3. Download and configure YAFFA

The next steps will guide you through the installation of YAFFA on the VM using Docker. For this, we'll use the terminal of the VM. For convenience, you can click the SSH button next to the VM name in the GCP console to open a terminal in the browser. Authenticate with your Google account if prompted.

### 3.1. Install Docker and Docker Compose

As a generic first step, make sure to update the package list and upgrade the installed packages on the VM.

```bash
sudo apt update && sudo apt upgrade -y
```

Install the latest version of Docker and Docker Compose on the VM. You can follow the official installation guides for [Docker](https://docs.docker.com/engine/install/ubuntu/) and [Docker Compose](https://docs.docker.com/compose/install/). I suggest completing the post-installation steps for Docker to run it as a non-root user as described in the [related guide](https://docs.docker.com/engine/install/linux-postinstall/). This will allow you to run Docker commands without using `sudo`, and also to start Docker at boot.

### 3.2. Download YAFFA files

Now, let's proceed to getting the YAFFA files and configuring the application. Assuming that you are in the home directory of the user, you can create a new directory for YAFFA and navigate to it.

```bash
mkdir yaffa && cd yaffa
```

Retrieve the necessary files to run YAFFA with Docker. You need to download the `docker-compose.yml` and `.env` files. You can use the terminal to download the files directly.

```bash
curl -o docker-compose.yml https://raw.githubusercontent.com/kantorge/yaffa/refs/heads/main/docker/docker-compose.yml
```

```bash
curl -o .env https://raw.githubusercontent.com/kantorge/yaffa/refs/heads/main/.env.example
```

To set up HTTPS access, you also need a `Caddyfile` to configure Caddy as a reverse proxy. You can download it using the following command.

```bash
curl -o Caddyfile https://raw.githubusercontent.com/kantorge/yaffa/refs/heads/main/docker/Caddyfile
```

:::tip Using a different reverse proxy?

This guide uses the optional Caddy service from the Docker Compose setup, which is enabled with the `https` Compose profile. If you'd rather put YAFFA behind your own reverse proxy (Nginx Proxy Manager, Traefik, nginx, Apache, a cloud load balancer, etc.), see [Running YAFFA behind a custom reverse proxy](reverse-proxy-https.md) to avoid mixed-content errors.

:::

### 3.3. Configure YAFFA

As any Laravel application, YAFFA needs to be configured to work with your environment. This includes setting up the database connection, application key, and other settings.

* To do this, open the `.env` file in your text editor, e.g.

```bash
nano .env
```

import EnvFileUpdated from '/img/docker-vps-installation/9-env-key-settings.png';

<img src={EnvFileUpdated} alt="Screenshot of the most important items in the .env file updated" className="zoomable img-25 img-float-right" /> Review and edit the database settings if you want to use a different database name, user, or password. **Most importantly**, you need to set the `DB_HOST` to `db`, which is the name of the MySQL service in the Docker Compose file.

In this tutorial, we also configure the application to use a custom subdomain and port. Make the following changes, too, adapting them to your domain and subdomain.

```env
APP_URL=http://yaffa.example.com:8400

SANCTUM_STATEFUL_DOMAINS=yaffa.example.com:8400
SESSION_DOMAIN=yaffa.example.com

TRUSTED_PROXIES=*

# Only Caddy publishes ports on the host, see the "Ports" section below
APP_PORT=127.0.0.1:
```

Once you are done with all changes, save the file and exit the editor.

#### Application key

You do not need to set `APP_KEY`. Leave it empty, and on the first start the container generates a key and keeps it in the `yaffa_storage` volume (`storage/app/.app_key`), so restarts and container re-creation keep using the same key. If you already have an `APP_KEY` in your `.env`, it is used as is.

:::note Running YAFFA 3.x?

Before 4.0, the application key had to be generated manually. When installing a 3.x release, fill in `APP_KEY` yourself, for example with the following command. It assumes that you are in the `yaffa` directory, and you have OpenSSL installed.

```bash
grep -q '^APP_KEY=' .env && \
  sed -i 's|^APP_KEY=.*|APP_KEY=base64:'"$(openssl rand -base64 32)"'|' .env || \
  echo "APP_KEY=base64:$(openssl rand -base64 32)" >> .env
```

:::


#### Ports

In the Docker Compose file, Caddy is a separate service that only starts with the `https` profile. By default, the `app` service publishes port 80 on the host, which would conflict with Caddy. That is why we set `APP_PORT=127.0.0.1:` in the `.env` file above: the trailing colon means that the application is not published on the host at all, and can only be reached through Caddy, which handles the HTTPS traffic and forwards it to the application.

Given that we use a custom port for the application, we also need to update the `docker-compose.yml` file to expose that port to the host. Open the file in your text editor.

```bash
nano docker-compose.yml
```

Find the `ports` section of the `caddy` service, and replace it to expose the custom port 8400 instead of the default ports 80 and 443.

```yaml
  caddy:
    ports:
      - "8400:8400"
```

Finally, you need to adjust the `Caddyfile` to use your domain and subdomain. Open the file in your text editor.

```bash
nano Caddyfile
```

Update the sample domain and subdomain to your own, and save the file.

```plaintext
yaffa.example.com:8400 {
  reverse_proxy app:80
}
```

## 4. Start YAFFA

At this point, you can start YAFFA using Docker Compose. As Caddy is part of the `https` profile, make sure to enable it.

```bash
docker compose --profile https up -d
```

Once the images are pulled and the containers are created, you can access YAFFA using the subdomain and port you have configured.

import YaffaRunningInBrowser from '/img/docker-vps-installation/11-yaffa-login.png';

<img src={YaffaRunningInBrowser} alt="Screenshot of YAFFA running in the browser" className="zoomable img-50" />
<br /><br />

:::caution Keep the `yaffa_storage` named volume

YAFFA keeps its logs, cache, sessions, and (in the future) uploaded files under `/var/www/html/storage` inside the container. The provided `docker-compose.yml` mounts this path as a **named volume** (`yaffa_storage`), which Docker automatically populates from the image — including the required subdirectories and their permissions — on the first run.

Do **not** replace this named volume with a host bind mount (for example `./storage:/var/www/html/storage`) unless you are prepared to manage it yourself. An empty host directory shadows the `storage/framework/{sessions,cache,views}` and `storage/logs` folders that ship inside the image, which leads to errors such as *"There is no existing directory at /var/www/html/storage/logs"* or *"Failed to open stream: No such file or directory"*. If you must use a bind mount, create those subdirectories and set the correct ownership before starting the containers.

The `yaffa_storage` volume also holds the application key that YAFFA generates on first start (`storage/app/.app_key`, see [the application key](#application-key) note in the configuration step). That key protects sessions and encrypted data, such as two-factor authentication secrets. Include this volume in your [backups](../../other-resources/backup-docker-volumes.md), and never delete it without keeping a copy of the key.


:::

:::caution
You now have a working instance of YAFFA, which stores its data in a MySQL database. The MySQL files, logs, and any uploaded content are located in the `yaffa_db` and `yaffa_storage` Docker volumes, respectively.

* If you delete these volumes, you will lose all your data.
* **To back up your YAFFA data**, please refer to the [Backup YAFFA Docker Volumes](../../other-resources/backup-docker-volumes.md) guide.
* **To restore from a backup**, please refer to the [Restore YAFFA from Docker Volume Backups](../../other-resources/restore-docker-volumes.md) guide.
* If you want to keep your data private, you need to secure access to the Docker volumes.

For a production-ready VPS instance, regular automated backups are essential to protect your financial data and ensure business continuity.

Also, the various security settings of the VM, the Docker containers, and the YAFFA application are not fully covered in this guide. Make sure to take further steps to secure your environment if you plan to use it in production.
:::